import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import type { Transaction } from '@/types/models';

import { useAuth } from './use-auth';

const LOAD_ERROR = 'Could not load your recent transactions. Try again in a moment.';

type UseRecentTransactionsResult = {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

/** The latest transactions for the Home screen (default: 3). */
export function useRecentTransactions(limit = 3): UseRecentTransactionsResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!userId) {
        setTransactions([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);

      const { data, error: selectError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (selectError) {
        console.warn('Loading recent transactions failed:', selectError.message);
        setError(LOAD_ERROR);
        setIsLoading(false);
        return;
      }

      setTransactions(data ?? []);
      setIsLoading(false);
    },
    [userId, limit],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const refetch = useCallback(async () => {
    await load(true);
  }, [load]);

  return { transactions, isLoading, error, refetch };
}
