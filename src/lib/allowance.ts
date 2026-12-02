/** Business rules for the allowance tracker (AGENTS.md section 6). */

import { daysBetween, parseDateOnly } from './dates';

export type AllowanceSummary = {
  amount: number;
  spent: number;
  /** Allowance left = amount − expenses since received_date. Can go negative. */
  left: number;
  /** Spent ÷ amount, capped at 1 (100%). */
  progress: number;
  /** Whole days between today and next_date. 0 = today, negative = passed. */
  daysToGo: number;
  /** Ready-to-show text for the "days to go" pill. */
  daysLabel: string;
};

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function calculateAllowanceLeft(amount: number, spent: number): number {
  return roundMoney(amount - spent);
}

function calculateProgress(amount: number, spent: number): number {
  if (amount <= 0) return 0;
  return Math.min(Math.max(spent / amount, 0), 1);
}

function calculateDaysToGo(nextDate: string, today: Date = new Date()): number {
  return daysBetween(today, parseDateOnly(nextDate));
}

function formatDaysToGo(days: number): string {
  if (days < 0) return 'Allowance day passed';
  if (days === 0) return 'Today';
  return days === 1 ? '1 day to go' : `${days} days to go`;
}

export function summarizeAllowance(
  amount: number,
  spent: number,
  nextDate: string,
  today: Date = new Date(),
): AllowanceSummary {
  const daysToGo = calculateDaysToGo(nextDate, today);

  return {
    amount: roundMoney(amount),
    spent: roundMoney(spent),
    left: calculateAllowanceLeft(amount, spent),
    progress: calculateProgress(amount, spent),
    daysToGo,
    daysLabel: formatDaysToGo(daysToGo),
  };
}
