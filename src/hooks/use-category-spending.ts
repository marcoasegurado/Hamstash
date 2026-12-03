import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchCategoryMonthSpending } from '@/lib/category-spending';
import { parseDateOnly } from '@/lib/dates';

import { useAuth } from './use-auth';
import { useDataRefresh } from './use-data-refresh';

type UseCategorySpendingResult = {
  /** Expenses per category id for the month being shown. */
  spending: Map<string, number>;
  refresh: () => Promise<void>;
};

/**
 * Expenses per category for one calendar month, used by the category limit
 * progress bars (PLAN.md step 20). Reloads whenever a transaction is written.
 */
export function useCategorySpending(monthDate: Date): UseCategorySpendingResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;

  const [spending, setSpending] = useState<Map<string, number>>(new Map());
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!userId) {
      setSpending(new Map());
      return;
    }

    const currentRequest = ++requestId.current;
    const next = await fetchCategoryMonthSpending(userId, parseDateOnly(`${monthKey}-01`));

    // A newer request (or a failed read, which returns null) must not clear
    // the numbers already on screen.
    if (currentRequest !== requestId.current || !next) return;

    setSpending(next);
  }, [monthKey, userId]);

  useEffect(() => {
    void load();
  }, [load]);

  useDataRefresh(() => {
    void load();
  });

  return { spending, refresh: load };
}
