/**
 * Monthly report calculations (PLAN.md step 21). Totals are built from the
 * same transaction rows the History screen shows, so the two screens always
 * agree for the same month.
 */

import { colors } from '@/theme';
import type { Category, Transaction } from '@/types/models';

import { roundMoney } from './allowance';
import { accentForColor } from './category-colors';
import { daysInMonth, formatMonthShort } from './dates';

export const UNCATEGORIZED_ID = 'uncategorized';

export type ReportCategory = {
  id: string;
  name: string;
  /** Stored icon key, used by the Top 3 rows. */
  icon: string | null;
  /** Accent colour used for the donut segment, dot and bar. */
  color: string;
  amount: number;
  /** Exact 0–1 share, used for chart geometry. */
  share: number;
  /** Rounded share for the "40%" labels. */
  percent: number;
};

export type ReportComparison = {
  key: 'income' | 'expenses' | 'difference';
  label: string;
  current: number;
  previous: number;
  /** current − previous. */
  delta: number;
  /** False turns the delta pill red (e.g. expenses went up). */
  isImprovement: boolean;
  /** Bar lengths, 0–1, sharing one scale across the whole card. */
  currentRatio: number;
  previousRatio: number;
};

export type ReportDailyAverage = {
  current: number;
  previous: number;
  delta: number;
  /** A lower daily average is an improvement. */
  isImprovement: boolean;
  days: number;
  /** "Nov 1 – Nov 30 · 30 days" */
  rangeLabel: string;
};

export type MonthlyReport = {
  monthLabel: string;
  previousMonthLabel: string;
  totalSpent: number;
  totalIncome: number;
  difference: number;
  categories: ReportCategory[];
  topCategories: ReportCategory[];
  categoryCount: number;
  comparisons: ReportComparison[];
  dailyAverage: ReportDailyAverage;
  /** False when the month has no transactions at all. */
  hasData: boolean;
};

type BuildReportInput = {
  month: Date;
  previousMonth: Date;
  transactions: Transaction[];
  previousTransactions: Transaction[];
  categories: Category[];
};

function sumOf(transactions: Transaction[], type: Transaction['type']): number {
  return roundMoney(
    transactions.reduce((total, row) => (row.type === type ? total + Number(row.amount) : total), 0),
  );
}

function categorySpending(
  transactions: Transaction[],
  categories: Category[],
): ReportCategory[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const totals = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue;

    const key = transaction.category_id ?? UNCATEGORIZED_ID;
    totals.set(key, roundMoney((totals.get(key) ?? 0) + Number(transaction.amount)));
  }

  const totalSpent = [...totals.values()].reduce((total, amount) => total + amount, 0);

  return [...totals.entries()]
    .map(([id, amount]) => {
      const category = byId.get(id);
      return {
        id,
        name: category?.name ?? 'No category',
        icon: category?.icon ?? null,
        color: category?.color ? accentForColor(category.color) : colors.placeholder,
        amount: roundMoney(amount),
        share: totalSpent > 0 ? amount / totalSpent : 0,
        percent: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
}

export function buildMonthlyReport({
  month,
  previousMonth,
  transactions,
  previousTransactions,
  categories,
}: BuildReportInput): MonthlyReport {
  const totalSpent = sumOf(transactions, 'expense');
  const totalIncome = sumOf(transactions, 'income');
  const previousSpent = sumOf(previousTransactions, 'expense');
  const previousIncome = sumOf(previousTransactions, 'income');

  const difference = roundMoney(totalIncome - totalSpent);
  const previousDifference = roundMoney(previousIncome - previousSpent);

  const categoriesInMonth = categorySpending(transactions, categories);

  // One shared scale keeps the six bars in the comparison card comparable.
  const scale = Math.max(
    Math.abs(totalIncome),
    Math.abs(totalSpent),
    Math.abs(difference),
    Math.abs(previousIncome),
    Math.abs(previousSpent),
    Math.abs(previousDifference),
    0,
  );
  const ratio = (value: number) => (scale > 0 ? Math.abs(value) / scale : 0);
  const delta = (current: number, previous: number) => roundMoney(current - previous);

  const comparisons: ReportComparison[] = [
    {
      key: 'income',
      label: 'Income',
      current: totalIncome,
      previous: previousIncome,
      delta: delta(totalIncome, previousIncome),
      isImprovement: totalIncome >= previousIncome,
      currentRatio: ratio(totalIncome),
      previousRatio: ratio(previousIncome),
    },
    {
      key: 'expenses',
      label: 'Expenses',
      current: totalSpent,
      previous: previousSpent,
      delta: delta(totalSpent, previousSpent),
      isImprovement: totalSpent <= previousSpent,
      currentRatio: ratio(totalSpent),
      previousRatio: ratio(previousSpent),
    },
    {
      key: 'difference',
      label: 'Difference',
      current: difference,
      previous: previousDifference,
      delta: delta(difference, previousDifference),
      isImprovement: difference >= previousDifference,
      currentRatio: ratio(difference),
      previousRatio: ratio(previousDifference),
    },
  ];

  const days = daysInMonth(month);
  const previousDays = daysInMonth(previousMonth);
  const dailyAverage = roundMoney(totalSpent / days);
  const previousDailyAverage = roundMoney(previousSpent / previousDays);
  const monthLabel = formatMonthShort(month);

  return {
    monthLabel,
    previousMonthLabel: formatMonthShort(previousMonth),
    totalSpent,
    totalIncome,
    difference,
    categories: categoriesInMonth,
    topCategories: categoriesInMonth.slice(0, 3),
    categoryCount: categoriesInMonth.length,
    comparisons,
    dailyAverage: {
      current: dailyAverage,
      previous: previousDailyAverage,
      delta: roundMoney(dailyAverage - previousDailyAverage),
      isImprovement: dailyAverage <= previousDailyAverage,
      days,
      rangeLabel: `${monthLabel} 1 – ${monthLabel} ${days} · ${days} days`,
    },
    hasData: totalSpent > 0 || totalIncome > 0,
  };
}
