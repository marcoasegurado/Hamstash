/** Business rules for the allowance tracker (AGENTS.md section 6). */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

/** Parses a `YYYY-MM-DD` string as a local date (avoids UTC day shifts). */
export function parseDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

/** Formats a Date as `YYYY-MM-DD` in local time. */
export function toDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toDateOnly(parseDateOnly(value)) === value;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateAllowanceLeft(amount: number, spent: number): number {
  return roundMoney(amount - spent);
}

export function calculateProgress(amount: number, spent: number): number {
  if (amount <= 0) return 0;
  return Math.min(Math.max(spent / amount, 0), 1);
}

export function calculateDaysToGo(nextDate: string, today: Date = new Date()): number {
  const next = startOfDay(parseDateOnly(nextDate));
  return Math.round((next.getTime() - startOfDay(today).getTime()) / MS_PER_DAY);
}

export function formatDaysToGo(days: number): string {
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
