import { useCallback, useMemo } from 'react';

import { buildMonthlyReport } from '@/lib/reports';

import { useCategories } from './use-categories';
import { useTransactionHistory } from './use-transaction-history';

type UseReportResult = {
  report: ReturnType<typeof buildMonthlyReport>;
  isLoading: boolean;
  isOffline: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

/**
 * Builds the report for one month. It reuses the History data hook for the
 * selected and the previous month, so both screens read the same rows and the
 * offline cache works without a second cache to keep in sync.
 */
export function useReport(month: Date): UseReportResult {
  const previousMonth = useMemo(
    () => new Date(month.getFullYear(), month.getMonth() - 1, 1),
    [month],
  );

  const current = useTransactionHistory(month);
  const previous = useTransactionHistory(previousMonth);
  const {
    categories,
    isLoading: categoriesLoading,
    isOffline: categoriesOffline,
    error: categoriesError,
    refresh: refreshCategories,
  } = useCategories();

  const { refetch: refetchCurrent } = current;
  const { refetch: refetchPrevious } = previous;

  const report = useMemo(
    () =>
      buildMonthlyReport({
        month,
        previousMonth,
        transactions: current.transactions,
        previousTransactions: previous.transactions,
        categories,
      }),
    [month, previousMonth, current.transactions, previous.transactions, categories],
  );

  const refetch = useCallback(async () => {
    await Promise.all([refetchCurrent(), refetchPrevious(), refreshCategories()]);
  }, [refetchCurrent, refetchPrevious, refreshCategories]);

  return {
    report,
    isLoading: current.isLoading || previous.isLoading || categoriesLoading,
    isOffline: current.isOffline || previous.isOffline || categoriesOffline,
    error: current.error ?? previous.error ?? categoriesError,
    refetch,
  };
}
