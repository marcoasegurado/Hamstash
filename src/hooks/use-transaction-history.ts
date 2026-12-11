import { useCallback, useEffect, useState } from 'react';

import { notifyDataChanged } from '@/lib/data-events';
import { monthKey, monthRange } from '@/lib/dates';
import { CACHE_KEYS, isNetworkFailure, readCache, writeCache } from '@/lib/offline-cache';
import {
  applyQueue,
  findQueuedEntry,
  queueDelete,
  readQueue,
} from '@/lib/offline-queue';
import { supabase } from '@/lib/supabase';
import type { DisplayTransaction, Transaction } from '@/types/models';

import { useAuth } from './use-auth';

const LOAD_ERROR = 'Could not load your history. Check your connection and try again.';
const DELETE_ERROR = 'Could not delete the transaction. Try again in a moment.';

/** How many months are kept for offline reading. */
const CACHED_MONTHS = 12;

/** `YYYY-MM` → transactions, so switching months offline still works. */
type HistoryCache = Record<string, Transaction[]>;

/**
 * Reports load two months at once. Reading the cache once and writing it back
 * from both hooks at the same time would drop one of the months, so writes are
 * merged one at a time instead.
 */
let cacheWriteQueue: Promise<void> = Promise.resolve();

function cacheMonth(userId: string, key: string, rows: Transaction[]): void {
  cacheWriteQueue = cacheWriteQueue
    .then(async () => {
      const latest = (await readCache<HistoryCache>(userId, CACHE_KEYS.history)) ?? {};
      const nextCache: HistoryCache = { ...latest, [key]: rows };
      const keys = Object.keys(nextCache).sort();
      while (keys.length > CACHED_MONTHS) {
        delete nextCache[keys.shift() as string];
      }
      await writeCache(userId, CACHE_KEYS.history, nextCache);
    })
    .catch((error) => {
      console.warn('Saving the history cache failed:', error);
    });
}

export type DeleteResult = {
  error: string | null;
};

type UseTransactionHistoryResult = {
  transactions: DisplayTransaction[];
  isLoading: boolean;
  isDeleting: boolean;
  /** True when the list on screen comes from the offline cache. */
  isOffline: boolean;
  error: string | null;
  /** Reloads without showing the full-screen spinner (used on focus). */
  refetch: () => Promise<void>;
  deleteTransaction: (id: string) => Promise<DeleteResult>;
};

/** Loads the signed-in user's transactions for one month, newest first. */
export function useTransactionHistory(month: Date): UseTransactionHistoryResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const { from, to } = monthRange(month);
  const key = monthKey(month);

  const [transactions, setTransactions] = useState<DisplayTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!userId) {
        setTransactions([]);
        setError(null);
        setIsOffline(false);
        setIsLoading(false);
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);

      const cache = await readCache<HistoryCache>(userId, CACHE_KEYS.history);
      const cached = cache?.[key] ?? null;
      // Changes saved offline are merged into whatever list is on screen.
      const queued = await readQueue(userId);
      const range = { from, to };

      if (!silent) {
        // Show the saved month immediately; the fetch below replaces it.
        setTransactions(cached ? applyQueue(cached, queued, userId, range) : []);
        setIsLoading(Boolean(!cached));
      }

      const { data, error: selectError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .gte('date', from)
        .lte('date', to)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (selectError) {
        const offline = isNetworkFailure(selectError);
        console.warn('Loading history failed:', selectError.message);

        if (offline) {
          if (cached) setTransactions(applyQueue(cached, queued, userId, range));
          setError(null);
        } else {
          setError(LOAD_ERROR);
        }

        setIsOffline(offline);
        setIsLoading(false);
        return;
      }

      const rows = data ?? [];
      setTransactions(applyQueue(rows, queued, userId, range));
      setIsOffline(false);
      setIsLoading(false);

      cacheMonth(userId, key, rows);
    },
    [userId, key, from, to],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const refetch = useCallback(async () => {
    await load(true);
  }, [load]);

  const deleteTransaction = useCallback(
    async (id: string): Promise<DeleteResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to delete a transaction.' };
      }

      setIsDeleting(true);

      // An entry waiting in the queue is removed there; anything already on the
      // server gets a real delete (or a queued one when the phone is offline).
      const queued = await findQueuedEntry(userId, id);
      if (queued) {
        await queueDelete(userId, id);
        setIsDeleting(false);
        setTransactions((current) => current.filter((item) => item.id !== id));
        notifyDataChanged();
        return { error: null };
      }

      const { error: deleteError } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      setIsDeleting(false);

      if (deleteError) {
        if (isNetworkFailure(deleteError)) {
          // Offline: remember the delete and send it with the next sync.
          await queueDelete(userId, id);
          setTransactions((current) => current.filter((item) => item.id !== id));
          notifyDataChanged();
          return { error: null };
        }

        console.warn('Deleting the transaction failed:', deleteError.message);
        return { error: DELETE_ERROR };
      }

      setTransactions((current) => current.filter((item) => item.id !== id));
      notifyDataChanged();
      return { error: null };
    },
    [userId],
  );

  return {
    transactions,
    isLoading,
    isDeleting,
    isOffline,
    error,
    refetch,
    deleteTransaction,
  };
}
