import { useCallback, useEffect, useState } from 'react';

import { CACHE_KEYS, isNetworkFailure, readCache, writeCache } from '@/lib/offline-cache';
import { applyQueue, readQueue } from '@/lib/offline-queue';
import { supabase } from '@/lib/supabase';
import type { DisplayTransaction, Transaction } from '@/types/models';

import { useAuth } from './use-auth';

const LOAD_ERROR = 'Could not load your recent transactions. Try again in a moment.';

type UseRecentTransactionsResult = {
  transactions: DisplayTransaction[];
  isLoading: boolean;
  /** True when the list on screen comes from the offline cache. */
  isOffline: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

/** The latest transactions for the Home screen (default: 3). */
export function useRecentTransactions(limit = 3): UseRecentTransactionsResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [transactions, setTransactions] = useState<DisplayTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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

      const cached = await readCache<Transaction[]>(userId, CACHE_KEYS.recentTransactions);
      const queued = await readQueue(userId);

      if (cached && !silent) {
        setTransactions(applyQueue(cached, queued, userId).slice(0, limit));
        setIsLoading(false);
      }

      const { data, error: selectError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (selectError) {
        const offline = isNetworkFailure(selectError);
        console.warn('Loading recent transactions failed:', selectError.message);

        if (offline) {
          if (cached) setTransactions(applyQueue(cached, queued, userId).slice(0, limit));
          setError(null);
        } else {
          setError(LOAD_ERROR);
        }

        setIsOffline(offline);
        setIsLoading(false);
        return;
      }

      const rows = data ?? [];
      setTransactions(applyQueue(rows, queued, userId).slice(0, limit));
      setIsOffline(false);
      setIsLoading(false);
      void writeCache(userId, CACHE_KEYS.recentTransactions, rows);
    },
    [userId, limit],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const refetch = useCallback(async () => {
    await load(true);
  }, [load]);

  return { transactions, isLoading, isOffline, error, refetch };
}
