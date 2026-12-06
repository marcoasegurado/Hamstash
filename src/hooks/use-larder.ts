import { useMemo } from 'react';

import type { AllowanceSummary } from '@/lib/allowance';
import {
  biggestExpenseToday,
  buildLadder,
  buildPaceNote,
  dailyBudget,
  moodFor,
  percentLeft,
  seedPlan,
  stampLabel,
  type LarderDay,
  type LarderMood,
  type PaceNote,
  type SeedPlan,
} from '@/lib/larder';
import type { Category, Transaction } from '@/types/models';

export type LarderLadder = {
  days: LarderDay[];
  extraDays: number;
};

export type LarderView = {
  mood: LarderMood;
  percentLeft: number;
  stamp: string;
  seeds: SeedPlan;
  ladder: LarderLadder;
  pace: PaceNote;
};

type UseLarderInput = {
  summary: AllowanceSummary | null;
  transactions: Transaction[];
  categoryById: Map<string, Category>;
  today: Date;
};

/**
 * Turns the allowance summary into every derived value Home v3 needs: mood,
 * percent left, seed tray, day ladder and the mascot's pace sentence.
 */
export function useLarder({
  summary,
  transactions,
  categoryById,
  today,
}: UseLarderInput): LarderView | null {
  return useMemo(() => {
    if (!summary) return null;

    const perDay = dailyBudget(summary.left, summary.daysToGo);
    const biggest = biggestExpenseToday(transactions, today);

    const labelFor = (transaction: Transaction) => {
      const note = transaction.note?.trim();
      if (note) return note;
      const category = transaction.category_id
        ? categoryById.get(transaction.category_id)
        : null;
      return category?.name ?? (transaction.type === 'income' ? 'Income' : 'Expense');
    };

    return {
      mood: moodFor(summary),
      percentLeft: percentLeft(summary),
      stamp: stampLabel(summary.daysToGo),
      seeds: seedPlan(summary.available, summary.left),
      ladder: buildLadder(summary.daysToGo, perDay, today),
      pace: buildPaceNote({ summary, perDay, biggest, labelFor }),
    };
  }, [categoryById, summary, today, transactions]);
}
