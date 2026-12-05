import { useCallback, useEffect, useRef, useState } from 'react';

import { roundMoney } from '@/lib/allowance';
import { notifyDataChanged } from '@/lib/data-events';
import { isValidDateOnly } from '@/lib/dates';
import { CACHE_KEYS, isNetworkFailure, readCache, writeCache } from '@/lib/offline-cache';
import { supabase } from '@/lib/supabase';
import type { RecurringFrequency, RecurringTransaction } from '@/types/models';

import { useAuth } from './use-auth';

export type RecurringInput = {
  amount: number;
  categoryId: string | null;
  frequency: RecurringFrequency;
  /** YYYY-MM-DD */
  nextRunDate: string;
};

export type RecurringMutationResult = {
  error: string | null;
  item?: RecurringTransaction;
};

type UseRecurringTransactionsResult = {
  items: RecurringTransaction[];
  isLoading: boolean;
  isSaving: boolean;
  /** True when the list on screen comes from the offline cache. */
  isOffline: boolean;
  error: string | null;
  updateRecurring: (id: string, input: RecurringInput) => Promise<RecurringMutationResult>;
  setActive: (id: string, active: boolean) => Promise<RecurringMutationResult>;
  deleteRecurring: (id: string) => Promise<RecurringMutationResult>;
  refetch: () => Promise<void>;
  /** Reloads without the full-screen spinner, for focus-driven refreshes. */
  refresh: () => Promise<void>;
};

const LOAD_ERROR = 'Could not load your recurring transactions. Try again in a moment.';
const UPDATE_ERROR = 'Could not save the recurring transaction. Try again in a moment.';
const DELETE_ERROR = 'Could not delete the recurring transaction. Try again in a moment.';
const NOT_FOUND_ERROR = 'That recurring transaction could not be found.';

/** Active schedules first, then by the next run date. */
function sortItems(items: RecurringTransaction[]): RecurringTransaction[] {
  return [...items].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    return a.next_run_date.localeCompare(b.next_run_date);
  });
}

export function useRecurringTransactions(): UseRecurringTransactionsResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);
  // Mirrors the state so a mutation can cache the new list without waiting for
  // the next render, and without writing inside a state updater.
  const itemsRef = useRef<RecurringTransaction[]>([]);

  const applyItems = useCallback(
    (next: RecurringTransaction[]) => {
      const sorted = sortItems(next);
      itemsRef.current = sorted;
      setItems(sorted);
      if (userId) void writeCache(userId, CACHE_KEYS.recurring, sorted);
    },
    [userId],
  );

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false;
      const currentRequest = ++requestId.current;

      if (!userId) {
        itemsRef.current = [];
        setItems([]);
        setError(null);
        setIsOffline(false);
        setIsLoading(false);
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);

      const cached = await readCache<RecurringTransaction[]>(userId, CACHE_KEYS.recurring);

      if (cached && !silent) {
        itemsRef.current = sortItems(cached);
        setItems(sortItems(cached));
        setIsLoading(false);
      }

      const { data, error: selectError } = await supabase
        .from('recurring_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('active', { ascending: false })
        .order('next_run_date', { ascending: true });

      if (currentRequest !== requestId.current) return;

      if (selectError) {
        const offline = isNetworkFailure(selectError);
        console.warn('Loading recurring transactions failed:', selectError.message);

        if (offline) {
          if (cached) applyItems(cached);
          setError(null);
        } else {
          setError(LOAD_ERROR);
        }

        setIsOffline(offline);
        setIsLoading(false);
        return;
      }

      applyItems(data ?? []);
      setIsOffline(false);
      setIsLoading(false);
    },
    [userId, applyItems],
  );

  const refetch = useCallback(() => load(), [load]);
  const refresh = useCallback(() => load({ silent: true }), [load]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateRecurring = useCallback(
    async (id: string, input: RecurringInput): Promise<RecurringMutationResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to edit a recurring transaction.' };
      }

      if (!Number.isFinite(input.amount) || input.amount <= 0) {
        return { error: 'Enter an amount greater than zero.' };
      }
      if (!isValidDateOnly(input.nextRunDate)) {
        return { error: 'Pick a valid next run date.' };
      }

      const current = itemsRef.current.find((item) => item.id === id);
      if (!current) return { error: NOT_FOUND_ERROR };
      if (current.type === 'expense' && !input.categoryId) {
        return { error: 'Pick a category for this expense.' };
      }
      if (input.nextRunDate < current.start_date) {
        return { error: 'The next run date must be on or after the start date.' };
      }

      setIsSaving(true);
      const { data, error: updateError } = await supabase
        .from('recurring_transactions')
        .update({
          amount: roundMoney(input.amount),
          category_id: input.categoryId,
          frequency: input.frequency,
          next_run_date: input.nextRunDate,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('*')
        .single();
      setIsSaving(false);

      if (updateError) {
        console.warn('Editing a recurring transaction failed:', updateError.message);
        return { error: UPDATE_ERROR };
      }

      applyItems(itemsRef.current.map((item) => (item.id === id ? data : item)));
      notifyDataChanged();
      return { error: null, item: data };
    },
    [userId, applyItems],
  );

  const setActive = useCallback(
    async (id: string, active: boolean): Promise<RecurringMutationResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to pause a recurring transaction.' };
      }

      const previous = itemsRef.current;
      const current = previous.find((item) => item.id === id);
      if (!current) return { error: NOT_FOUND_ERROR };

      // Flip the switch straight away; put it back if the server rejects it.
      applyItems(previous.map((item) => (item.id === id ? { ...item, active } : item)));

      setIsSaving(true);
      const { data, error: updateError } = await supabase
        .from('recurring_transactions')
        .update({ active })
        .eq('id', id)
        .eq('user_id', userId)
        .select('*')
        .single();
      setIsSaving(false);

      if (updateError) {
        console.warn('Pausing a recurring transaction failed:', updateError.message);
        applyItems(previous);
        return { error: UPDATE_ERROR };
      }

      applyItems(itemsRef.current.map((item) => (item.id === id ? data : item)));
      notifyDataChanged();
      return { error: null, item: data };
    },
    [userId, applyItems],
  );

  const deleteRecurring = useCallback(
    async (id: string): Promise<RecurringMutationResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to delete a recurring transaction.' };
      }

      setIsSaving(true);
      const { error: deleteError } = await supabase
        .from('recurring_transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);
      setIsSaving(false);

      if (deleteError) {
        console.warn('Deleting a recurring transaction failed:', deleteError.message);
        return { error: DELETE_ERROR };
      }

      // Generated transactions keep their history; the database clears their link.
      applyItems(itemsRef.current.filter((item) => item.id !== id));
      notifyDataChanged();
      return { error: null };
    },
    [userId, applyItems],
  );

  return {
    items,
    isLoading,
    isSaving,
    isOffline,
    error,
    updateRecurring,
    setActive,
    deleteRecurring,
    refetch,
    refresh,
  };
}
