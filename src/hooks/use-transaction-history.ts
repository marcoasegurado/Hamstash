import { useCallback, useEffect, useState } from 'react';

import { notifyDataChanged } from '@/lib/data-events';
import { monthRange } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import type { Transaction } from '@/types/models';

import { useAuth } from './use-auth';

const LOAD_ERROR = 'Could not load your history. Check your connection and try again.';
const DELETE_ERROR = 'Could not delete the transaction. Try again in a moment.';

export type DeleteResult = {
  error: string | null;
};

type UseTransactionHistoryResult = {
  transactions: Transaction[];
  isLoading: boolean;
  isDeleting: boolean;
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

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!userId) {
        setTransactions([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      if (!silent) {
        setIsLoading(true);
        setTransactions([]);
      }
      setError(null);

      const { data, error: selectError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .gte('date', from)
        .lte('date', to)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (selectError) {
        console.warn('Loading history failed:', selectError.message);
        setError(LOAD_ERROR);
        setIsLoading(false);
        return;
      }

      setTransactions(data ?? []);
      setIsLoading(false);
    },
    [userId, from, to],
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
      const { error: deleteError } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);
      setIsDeleting(false);

      if (deleteError) {
        console.warn('Deleting the transaction failed:', deleteError.message);
        return { error: DELETE_ERROR };
      }

      setTransactions((current) => current.filter((item) => item.id !== id));
      notifyDataChanged();
      return { error: null };
    },
    [userId],
  );

  return { transactions, isLoading, isDeleting, error, refetch, deleteTransaction };
}
