/** Business rules for the allowance tracker (AGENTS.md section 6). */

import { daysBetween, parseDateOnly } from './dates';

export type AllowanceSummary = {
  /** Allowance amount plus income recorded since the allowance started. */
  available: number;
  spent: number;
  /** available − spent. Can go negative. */
  left: number;
  /** Spent ÷ available, capped at 1 (100%). */
  progress: number;
  /** Whole days between today and next_date. 0 = today, negative = passed. */
  daysToGo: number;
  /** Ready-to-show text for the "days to go" pill. */
  daysLabel: string;
};

type SummarizeAllowanceInput = {
  /** Allowance amount received for this period. */
  amount: number;
  /** Income recorded since the allowance started; it adds to the allowance. */
  income: number;
  /** Expenses since the allowance started. */
  spent: number;
  /** YYYY-MM-DD */
  nextDate: string;
  today?: Date;
};

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export type AllowanceWarningLevel = 'ok' | 'low' | 'critical' | 'overspent';

/**
 * Warning state for the Home card (AGENTS.md section 6): low once 20% or less
 * of the allowance is left, critical at 10% or less, overspent below zero.
 */
export function getAllowanceWarningLevel(summary: AllowanceSummary): AllowanceWarningLevel {
  if (summary.left < 0) return 'overspent';
  if (summary.available <= 0) return 'ok';

  const shareLeft = summary.left / summary.available;

  if (shareLeft <= 0.1) return 'critical';
  if (shareLeft <= 0.2) return 'low';
  return 'ok';
}

function calculateProgress(available: number, spent: number): number {
  if (available <= 0) return 0;
  return Math.min(Math.max(spent / available, 0), 1);
}

function calculateDaysToGo(nextDate: string, today: Date = new Date()): number {
  return daysBetween(today, parseDateOnly(nextDate));
}

function formatDaysToGo(days: number): string {
  if (days < 0) return 'Allowance day passed';
  if (days === 0) return 'Today';
  return days === 1 ? '1 day to go' : `${days} days to go`;
}

export function summarizeAllowance({
  amount,
  income,
  spent,
  nextDate,
  today = new Date(),
}: SummarizeAllowanceInput): AllowanceSummary {
  const available = roundMoney(amount + income);
  const daysToGo = calculateDaysToGo(nextDate, today);

  return {
    available,
    spent: roundMoney(spent),
    left: roundMoney(available - spent),
    progress: calculateProgress(available, spent),
    daysToGo,
    daysLabel: formatDaysToGo(daysToGo),
  };
}
