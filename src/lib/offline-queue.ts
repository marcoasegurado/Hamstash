/**
 * Offline writes (PLAN.md step 23, stage 2).
 *
 * A change made without a connection is kept in AsyncStorage as an ordered
 * queue and replayed against Supabase when the phone is online again. Each item
 * carries the time it was made, and the queue is replayed oldest first, so the
 * last write wins — the conflict rule agreed with Marco.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DisplayTransaction, Transaction, TransactionType } from '@/types/models';

import { notifyDataChanged } from './data-events';
import { isNetworkFailure } from './offline-cache';
import { supabase } from './supabase';

const QUEUE_KEY_PREFIX = '@hamstash/offline-queue/v1';

export type QueuedInput = {
  type: TransactionType;
  amount: number;
  categoryId: string | null;
  /** YYYY-MM-DD */
  date: string;
  note: string | null;
};

export type QueueOperation = 'create' | 'update' | 'delete';

export type QueueItem = {
  /** The server row id, or the client-made id for an entry that never synced. */
  transactionId: string;
  operation: QueueOperation;
  /** Epoch ms; the queue is replayed oldest first. */
  createdAt: number;
  /** New values for a create or an update. */
  input?: QueuedInput;
  /**
   * Creates: the repeat schedule the entry belongs to.
   * Deletes: a schedule that should be removed along with the entry.
   */
  recurringId?: string | null;
};

export type QueueFlushResult = {
  synced: number;
  /** Entries dropped because the row was already deleted somewhere else. */
  dropped: number;
  /** Friendly lines to show the user after a conflict. */
  messages: string[];
  /** The stored session expired, so the user has to log in again. */
  needsLogin: boolean;
  /** The flush stopped because the phone is still offline. */
  isOffline: boolean;
};

type QueueSource = { code?: string; message?: string; status?: number };

const EDIT_CONFLICT =
  'One edited entry could not sync because it was deleted somewhere else. It was dropped.';

function queueKey(userId: string): string {
  return `${QUEUE_KEY_PREFIX}/${userId}`;
}

function isQueueItem(value: unknown): value is QueueItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<QueueItem>;
  return (
    typeof item.transactionId === 'string' &&
    typeof item.createdAt === 'number' &&
    (item.operation === 'create' ||
      item.operation === 'update' ||
      item.operation === 'delete')
  );
}

/** Everything still waiting to be sent, oldest first. */
export async function readQueue(userId: string): Promise<QueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(queueKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isQueueItem).sort((a, b) => a.createdAt - b.createdAt);
  } catch (error) {
    console.warn('Reading the offline queue failed:', error);
    return [];
  }
}

async function writeQueue(userId: string, items: QueueItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(queueKey(userId), JSON.stringify(items));
  } catch (error) {
    console.warn('Saving the offline queue failed:', error);
  }
}

/**
 * Read-modify-write calls run one at a time: two saves close together must not
 * overwrite each other.
 */
let writeChain: Promise<unknown> = Promise.resolve();

function updateQueue(
  userId: string,
  mutate: (current: QueueItem[]) => QueueItem[],
): Promise<QueueItem[]> {
  const run = writeChain.then(async () => {
    const current = await readQueue(userId);
    const next = mutate(current);
    await writeQueue(userId, next);
    return next;
  });

  writeChain = run.catch(() => undefined);
  return run;
}

/** How many changes are still waiting (used before signing out). */
export async function countQueuedChanges(userId: string): Promise<number> {
  const items = await readQueue(userId);
  return items.length;
}

/** Removes this account's queue (called on logout). */
export async function clearUserQueue(userId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(queueKey(userId));
  } catch (error) {
    console.warn('Clearing the offline queue failed:', error);
  }
}

/** Drops accounts that used this phone before, so queues never mix. */
export async function clearOtherUserQueues(userId: string): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const mine = queueKey(userId);
    const others = keys.filter(
      (key) => key.startsWith(`${QUEUE_KEY_PREFIX}/`) && key !== mine,
    );
    if (others.length > 0) await AsyncStorage.multiRemove(others);
  } catch (error) {
    console.warn('Clearing other accounts’ offline queues failed:', error);
  }
}

/** RFC 4122 v4 id. React Native has no crypto.randomUUID, and the id only has
 *  to be unique on this phone to keep an offline save from being sent twice. */
export function createTransactionId(): string {
  const hex = '0123456789abcdef';
  let id = '';

  for (let index = 0; index < 36; index += 1) {
    if (index === 8 || index === 13 || index === 18 || index === 23) id += '-';
    else if (index === 14) id += '4';
    else if (index === 19) id += hex[8 + Math.floor(Math.random() * 4)];
    else id += hex[Math.floor(Math.random() * 16)];
  }

  return id;
}

function pendingTransaction(item: QueueItem, userId: string): DisplayTransaction {
  const input = item.input;
  if (!input) throw new Error('A queued entry is missing its values.');

  return {
    id: item.transactionId,
    user_id: userId,
    created_at: new Date(item.createdAt).toISOString(),
    type: input.type,
    amount: input.amount,
    category_id: input.categoryId,
    date: input.date,
    note: input.note,
    recurring_id: item.recurringId ?? null,
    pending: true,
  };
}

/** Adds, replaces or drops rows to match the changes still waiting to sync. */
export function applyQueue(
  rows: Transaction[],
  items: QueueItem[],
  userId: string,
  range: { from?: string; to?: string } = {},
): DisplayTransaction[] {
  if (items.length === 0) return rows;

  const byId = new Map<string, DisplayTransaction>();
  for (const row of rows) byId.set(row.id, row);

  for (const item of items) {
    if (item.operation === 'delete') {
      byId.delete(item.transactionId);
      continue;
    }

    if (!item.input) continue;

    if (item.operation === 'update' && byId.has(item.transactionId)) {
      const current = byId.get(item.transactionId) as DisplayTransaction;
      byId.set(item.transactionId, {
        ...current,
        type: item.input.type,
        amount: item.input.amount,
        category_id: item.input.categoryId,
        date: item.input.date,
        note: item.input.note,
        pending: true,
      });
      continue;
    }

    byId.set(item.transactionId, pendingTransaction(item, userId));
  }

  const inRange = (date: string): boolean =>
    (!range.from || date >= range.from) && (!range.to || date <= range.to);

  return [...byId.values()]
    .filter((row) => inRange(row.date))
    .sort((a, b) =>
      a.date === b.date
        ? b.created_at.localeCompare(a.created_at)
        : b.date.localeCompare(a.date),
    );
}

/**
 * The queued version of one entry, so a screen can show (and edit) a change
 * that has not synced yet. Returns null for entries that only live on the server.
 */
export async function findQueuedEntry(
  userId: string,
  transactionId: string,
): Promise<DisplayTransaction | null> {
  const items = await readQueue(userId);
  const queued = items.filter(
    (item) => item.transactionId === transactionId && item.operation !== 'delete',
  );
  const latest = queued[queued.length - 1];
  return latest ? pendingTransaction(latest, userId) : null;
}

export async function queueCreate(
  userId: string,
  transactionId: string,
  input: QueuedInput,
  recurringId: string | null = null,
): Promise<DisplayTransaction> {
  const item: QueueItem = {
    transactionId,
    operation: 'create',
    createdAt: Date.now(),
    input,
    recurringId,
  };

  await updateQueue(userId, (current) => [...current, item]);
  return pendingTransaction(item, userId);
}

export async function queueUpdate(
  userId: string,
  transactionId: string,
  input: QueuedInput,
): Promise<DisplayTransaction> {
  const items = await updateQueue(userId, (current) => {
    const index = current.findIndex(
      (item) =>
        item.transactionId === transactionId &&
        (item.operation === 'create' || item.operation === 'update'),
    );

    // Still unsynced (or edited before): change the queued values in place, so
    // the entry keeps its place in the queue and keeps the original timestamp.
    if (index >= 0) {
      const next = [...current];
      next[index] = { ...current[index], input };
      return next;
    }

    return [
      ...current,
      { transactionId, operation: 'update', createdAt: Date.now(), input },
    ];
  });

  const item = items.find(
    (entry) =>
      entry.transactionId === transactionId &&
      (entry.operation === 'create' || entry.operation === 'update'),
  );

  if (!item) throw new Error('The queued entry could not be saved.');
  return pendingTransaction(item, userId);
}

/**
 * Deletes an entry offline. A change that never synced is simply removed from
 * the queue; anything else gets a delete to replay later.
 */
export async function queueDelete(
  userId: string,
  transactionId: string,
  recurringId: string | null = null,
): Promise<void> {
  await updateQueue(userId, (current) => {
    const existing = current.filter((item) => item.transactionId === transactionId);
    const rest = current.filter((item) => item.transactionId !== transactionId);

    // Never reached the server, so there is nothing to delete online.
    if (existing.some((item) => item.operation === 'create')) return rest;

    return [
      ...rest,
      { transactionId, operation: 'delete', createdAt: Date.now(), recurringId },
    ];
  });
}

function sessionExpired(error: QueueSource): boolean {
  const message = (error.message ?? '').toLowerCase();
  return (
    error.status === 401 ||
    error.code === 'PGRST301' ||
    message.includes('jwt expired') ||
    message.includes('invalid jwt') ||
    message.includes('refresh token')
  );
}

type FlushOutcome =
  | { status: 'ok' }
  | { status: 'drop'; message: string }
  | { status: 'retry'; needsLogin: boolean; isOffline: boolean };

function rowFor(input: QueuedInput) {
  return {
    type: input.type,
    amount: input.amount,
    category_id: input.categoryId,
    date: input.date,
    note: input.note,
  };
}

async function flushItem(userId: string, item: QueueItem): Promise<FlushOutcome> {
  const retry = (error: QueueSource): FlushOutcome => ({
    status: 'retry',
    needsLogin: sessionExpired(error),
    isOffline: isNetworkFailure(error),
  });

  if (item.operation === 'create') {
    if (!item.input) return { status: 'ok' };

    const { error } = await supabase.from('transactions').insert({
      id: item.transactionId,
      user_id: userId,
      ...rowFor(item.input),
      recurring_id: item.recurringId ?? null,
    });

    if (!error) return { status: 'ok' };
    // Already sent on an earlier attempt: nothing else to do.
    if (error.code === '23505') return { status: 'ok' };

    console.warn('Syncing a saved entry failed:', error.message);
    return retry(error);
  }

  if (item.operation === 'update') {
    if (!item.input) return { status: 'ok' };

    const { data, error } = await supabase
      .from('transactions')
      .update(rowFor(item.input))
      .eq('id', item.transactionId)
      .eq('user_id', userId)
      .select('id');

    if (error) {
      console.warn('Syncing an edited entry failed:', error.message);
      return retry(error);
    }

    // Last write wins; a row deleted elsewhere cannot be updated any more.
    if (!data || data.length === 0) {
      return { status: 'drop', message: EDIT_CONFLICT };
    }

    return { status: 'ok' };
  }

  // Delete. The schedule goes first so the entry is not recreated.
  if (item.recurringId) {
    const { error: scheduleError } = await supabase
      .from('recurring_transactions')
      .delete()
      .eq('id', item.recurringId)
      .eq('user_id', userId);

    if (scheduleError) {
      console.warn('Syncing a removed schedule failed:', scheduleError.message);
      return retry(scheduleError);
    }
  }

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', item.transactionId)
    .eq('user_id', userId);

  if (error) {
    console.warn('Syncing a deleted entry failed:', error.message);
    return retry(error);
  }

  return { status: 'ok' };
}

async function removeItem(userId: string, item: QueueItem): Promise<void> {
  await updateQueue(userId, (current) =>
    current.filter(
      (entry) =>
        entry.transactionId !== item.transactionId ||
        entry.operation !== item.operation ||
        entry.createdAt !== item.createdAt,
    ),
  );
}

let flushing: Promise<QueueFlushResult> | null = null;

/**
 * Sends every queued change, oldest first, and stops at the first failure so
 * the order is never broken. Safe to call from anywhere (resume, focus, after
 * a write): calls share one run.
 */
export function flushTransactionQueue(userId: string): Promise<QueueFlushResult> {
  if (flushing) return flushing;

  const result: QueueFlushResult = {
    synced: 0,
    dropped: 0,
    messages: [],
    needsLogin: false,
    isOffline: false,
  };

  flushing = (async () => {
    const items = await readQueue(userId);

    for (const item of items) {
      const outcome = await flushItem(userId, item);

      if (outcome.status === 'retry') {
        result.needsLogin = outcome.needsLogin;
        result.isOffline = outcome.isOffline;
        break;
      }

      await removeItem(userId, item);

      if (outcome.status === 'drop') {
        result.dropped += 1;
        result.messages.push(outcome.message);
      } else {
        result.synced += 1;
      }
    }

    if (result.synced > 0 || result.dropped > 0) notifyDataChanged();
    return result;
  })()
    .catch((error: unknown) => {
      console.warn('Syncing the offline queue failed:', error);
      return result;
    })
    .finally(() => {
      flushing = null;
    });

  return flushing;
}
