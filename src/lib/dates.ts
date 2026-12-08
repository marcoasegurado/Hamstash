import type { RecurringFrequency } from '@/types/models';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

/** Whole days from `from` to `to`; 0 = same day, negative = `to` is in the past. */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY);
}

/** "November 2026" for the History month navigator. */
export function formatMonthYear(date: Date): string {
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

/** "November" — long month name used by the Reports empty state. */
export function formatMonthLong(date: Date): string {
  return MONTHS_LONG[date.getMonth()];
}

/** "Nov" — short month name used by the Reports comparison labels. */
export function formatMonthShort(date: Date): string {
  return MONTHS[date.getMonth()];
}

/** Number of calendar days in the month that contains `date`. */
export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/** `YYYY-MM` key used to cache one month of History at a time. */
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** First and last day of a month as `YYYY-MM-DD`, for range queries. */
export function monthRange(month: Date): { from: string; to: string } {
  return {
    from: toDateOnly(new Date(month.getFullYear(), month.getMonth(), 1)),
    to: toDateOnly(new Date(month.getFullYear(), month.getMonth() + 1, 0)),
  };
}

/** "THU 4 DEC" — the date line at the top of the v3 Home ledger. */
export function formatLedgerDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()].toUpperCase()} ${date.getDate()} ${MONTHS[
    date.getMonth()
  ].toUpperCase()}`;
}

/** "THU" — the weekday strip on the v3 day ladder. */
export function formatLedgerWeekday(date: Date): string {
  return WEEKDAYS[date.getDay()].toUpperCase();
}

/** "TODAY" or "NOV 29  /  SUNDAY" — a day heading in the v3 History ledger. */
export function formatLedgerDayHeading(date: Date, today: Date = new Date()): string {
  if (daysBetween(today, date) === 0) return 'TODAY';

  return `${MONTHS[date.getMonth()].toUpperCase()} ${date.getDate()}  /  ${WEEKDAYS[
    date.getDay()
  ].toUpperCase()}`;
}

/** A new date `offset` days after `date`, keeping local midnight. */
export function addDays(date: Date, offset: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

/** "Today", "Yesterday", or "Nov 29" (adds the year when it is not this year). */
export function formatDayGroup(date: Date, today: Date = new Date()): string {
  const days = daysBetween(today, date);

  if (days === 0) return 'Today';
  if (days === -1) return 'Yesterday';

  const label = `${MONTHS[date.getMonth()]} ${date.getDate()}`;
  return date.getFullYear() === today.getFullYear()
    ? label
    : `${label}, ${date.getFullYear()}`;
}

/** "Dec 8, 2026" — compact date for settings rows. */
export function formatShortDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** "DEC 08, 2026" — the allowance stamp in the v3 Keeper's Record. */
export function formatStampDate(date: Date): string {
  return `${MONTHS[date.getMonth()].toUpperCase()} ${String(date.getDate()).padStart(
    2,
    '0',
  )}, ${date.getFullYear()}`;
}

/** "NOVEMBER" — the ledger month named under the v3 entry slip. */
export function formatLedgerMonth(date: Date): string {
  return MONTHS_LONG[date.getMonth()].toUpperCase();
}

/** "TODAY  ·  DEC 04, 2026" — the date line on the v3 entry slip. */
export function formatEntryDate(date: Date, today: Date = new Date()): string {
  const days = daysBetween(today, date);
  const day =
    days === 0
      ? 'TODAY'
      : days === -1
        ? 'YESTERDAY'
        : days === 1
          ? 'TOMORROW'
          : WEEKDAYS[date.getDay()].toUpperCase();

  return `${day}  ·  ${formatStampDate(date)}`;
}

/** "TODAY", "YESTERDAY", "TOMORROW", or "DEC 04" — the saved-toast detail line. */
export function formatToastDay(date: Date, today: Date = new Date()): string {
  const days = daysBetween(today, date);

  if (days === 0) return 'TODAY';
  if (days === -1) return 'YESTERDAY';
  if (days === 1) return 'TOMORROW';

  return `${MONTHS[date.getMonth()].toUpperCase()} ${String(date.getDate()).padStart(2, '0')}`;
}

/** "Today, Nov 30, 2026", "Yesterday, …", or "Mon, Dec 1, 2026". */
export function formatTransactionDate(date: Date, today: Date = new Date()): string {
  const days = daysBetween(today, date);

  const day =
    days === 0 ? 'Today' : days === -1 ? 'Yesterday' : days === 1 ? 'Tomorrow' : WEEKDAYS[date.getDay()];

  return `${day}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** "Dec 7" — compact next-run date used by the Recurring list. */
export function formatMonthDay(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/**
 * Next occurrence of a repeat schedule. Weekly adds 7 days; monthly keeps the
 * same day number and clamps to the last day of the next month.
 */
export function nextRepeatDate(dateOnly: string, frequency: RecurringFrequency): string {
  const date = parseDateOnly(dateOnly);

  if (frequency === 'weekly') {
    date.setDate(date.getDate() + 7);
    return toDateOnly(date);
  }

  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return toDateOnly(date);
}
