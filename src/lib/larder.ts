/**
 * Derived numbers for the v3 "Larder" Home screen (Figma node 105:280).
 * Pure functions so the screen and the hook stay easy to test.
 */

import type { Transaction } from '@/types/models';

import type { AllowanceSummary } from './allowance';
import { addDays, formatLedgerWeekday, toDateOnly } from './dates';
import { formatCurrencyCompact } from './formatters';

export type LarderMood = 'happy' | 'calm' | 'worried' | 'sad';
export type SeedSlot = 'seed' | 'hull';

export type LarderDay = {
  date: Date;
  weekday: string;
  day: number;
  /** Daily pace shown under the day number. */
  amount: number;
  isToday: boolean;
};

export type SeedPlan = {
  /** Peso value of one seed; scales so the tray never needs more than 40. */
  value: number;
  slots: SeedSlot[];
  seedCount: number;
  hullCount: number;
  /** True when even the largest seed value still needed more than 40 symbols. */
  capped: boolean;
  /** Symbols the tray had to hide when capped. */
  hidden: number;
};

export type PaceNote = {
  perDay: number;
  headline: string;
  detail: string;
  biggest: { label: string; amount: number } | null;
};

/** Seed values, smallest first. */
const SEED_STEPS = [50, 100, 200, 500, 1000, 2000, 5000] as const;

const TRAY_SIZE = 40;

/** Agreed thresholds: Happy ≥ 50%, Calm 20–49%, Worried 10–19%, Sad < 10%. */
export function moodFor(summary: AllowanceSummary): LarderMood {
  if (summary.left <= 0 || summary.available <= 0) return 'sad';

  // Use the same rounded percentage the slab displays, so "50% LEFT" is never
  // paired with the calm slab.
  const percent = percentLeft(summary);
  if (percent >= 50) return 'happy';
  if (percent >= 20) return 'calm';
  if (percent >= 10) return 'worried';
  return 'sad';
}

/** Whole percentage of the allowance still available, capped to 0–100. */
export function percentLeft(summary: AllowanceSummary): number {
  if (summary.available <= 0) return 0;
  const ratio = Math.round((summary.left / summary.available) * 100);
  return Math.min(100, Math.max(0, ratio));
}

function seedValueFor(available: number): number {
  const total = Math.max(available, 0);
  for (const value of SEED_STEPS) {
    if (Math.ceil(total / value) <= TRAY_SIZE) return value;
  }
  return SEED_STEPS[SEED_STEPS.length - 1];
}

export function seedPlan(available: number, left: number): SeedPlan {
  const value = seedValueFor(available);
  const total = Math.max(available, 0);
  const wanted = Math.ceil(total / value);
  const capped = wanted > TRAY_SIZE;
  const slotCount = Math.min(TRAY_SIZE, wanted);
  const seedCount = Math.min(
    slotCount,
    Math.max(0, Math.floor(Math.max(left, 0) / value)),
  );
  const hullCount = slotCount - seedCount;

  const slots: SeedSlot[] = [
    ...Array.from({ length: seedCount }, () => 'seed' as const),
    ...Array.from({ length: hullCount }, () => 'hull' as const),
  ];

  return {
    value,
    slots,
    seedCount,
    hullCount,
    capped,
    hidden: Math.max(0, wanted - TRAY_SIZE),
  };
}

/** Money available per remaining day. Never negative; 0 days counts as today. */
export function dailyBudget(left: number, daysToGo: number): number {
  return Math.max(left, 0) / Math.max(daysToGo, 1);
}

/** Up to five day blocks starting today, plus a count of days the ladder hides. */
export function buildLadder(
  daysToGo: number,
  perDay: number,
  today: Date,
): { days: LarderDay[]; extraDays: number } {
  if (daysToGo < 0) return { days: [], extraDays: 0 };

  const count = Math.min(Math.max(daysToGo, 1), 5);
  const days = Array.from({ length: count }, (_, index) => {
    const date = addDays(today, index);
    return {
      date,
      weekday: formatLedgerWeekday(date),
      day: date.getDate(),
      amount: perDay,
      isToday: index === 0,
    };
  });

  return { days, extraDays: Math.max(daysToGo - 5, 0) };
}

export function stampLabel(daysToGo: number): string {
  if (daysToGo > 0) return `${daysToGo} DAY${daysToGo === 1 ? '' : 'S'} TO GO`;
  if (daysToGo === 0) return 'TODAY';
  return 'DUE';
}

/** Biggest expense dated today, or null when nothing was logged. */
export function biggestExpenseToday(
  transactions: Transaction[],
  today: Date,
): Transaction | null {
  const key = toDateOnly(today);
  let biggest: Transaction | null = null;

  for (const transaction of transactions) {
    if (transaction.type !== 'expense' || transaction.date !== key) continue;
    if (!biggest || transaction.amount > biggest.amount) biggest = transaction;
  }

  return biggest;
}

type PaceNoteInput = {
  summary: AllowanceSummary;
  perDay: number;
  biggest: Transaction | null;
  /** Falls back to a plain "Expense" when the transaction has no note/category. */
  labelFor: (transaction: Transaction) => string;
};

/** The big daily-pace line and the mascot's sentence underneath. */
export function buildPaceNote({
  summary,
  perDay,
  biggest,
  labelFor,
}: PaceNoteInput): PaceNote {
  const left = Math.max(summary.left, 0);
  const days = Math.max(summary.daysToGo, 1);

  const headline =
    summary.daysToGo < 0
      ? `${formatCurrencyCompact(left)} left.`
      : summary.daysToGo === 0
        ? `${formatCurrencyCompact(left)} left today.`
        : `${formatCurrencyCompact(perDay)} a day.`;

  const span =
    summary.daysToGo < 0
      ? `${formatCurrencyCompact(left)} still in the larder.`
      : `${formatCurrencyCompact(left)} over ${days} ${days === 1 ? 'day' : 'days'}.`;

  let line: string;
  if (!biggest) {
    line =
      summary.daysToGo > 0
        ? 'No spending logged today.'
        : 'Your allowance is due — set the next date.';
  } else {
    const label = labelFor(biggest).trim() || 'Expense';
    const lower = label.charAt(0).toLowerCase() + label.slice(1);
    const amount = formatCurrencyCompact(biggest.amount);
    const ratio = perDay > 0 ? biggest.amount / perDay : Number.POSITIVE_INFINITY;

    // Thresholds tuned to the four reference frames (0.34, 0.43, 0.71, 1.42).
    if (ratio <= 0.4) {
      line = `${label} (${amount}) is today’s biggest spend.`;
    } else if (ratio <= 0.6) {
      line = `Another ${lower} like today’s (${amount}) still fits.`;
    } else if (ratio <= 1) {
      line = `One ${amount} ${lower} takes most of a day.`;
    } else {
      line = `A ${amount} ${lower} won’t fit inside that.`;
    }
  }

  return {
    perDay,
    headline,
    detail: `${span} ${line}`,
    biggest: biggest
      ? { label: labelFor(biggest).trim() || 'Expense', amount: biggest.amount }
      : null,
  };
}
