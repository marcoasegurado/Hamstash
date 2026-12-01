import { toDateOnly } from './allowance';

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

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** "November 2026" for the History month navigator. */
export function formatMonthYear(date: Date): string {
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

/** First and last day of a month as `YYYY-MM-DD`, for range queries. */
export function monthRange(month: Date): { from: string; to: string } {
  return {
    from: toDateOnly(new Date(month.getFullYear(), month.getMonth(), 1)),
    to: toDateOnly(new Date(month.getFullYear(), month.getMonth() + 1, 0)),
  };
}

/** "Today", "Yesterday", or "Nov 29" (adds the year when it is not this year). */
export function formatDayGroup(date: Date, today: Date = new Date()): string {
  const days = Math.round(
    (startOfDay(date).getTime() - startOfDay(today).getTime()) / MS_PER_DAY,
  );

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

/** "Today, Nov 30, 2026", "Yesterday, …", or "Mon, Dec 1, 2026". */
export function formatTransactionDate(date: Date, today: Date = new Date()): string {
  const days = Math.round(
    (startOfDay(date).getTime() - startOfDay(today).getTime()) / MS_PER_DAY,
  );

  const day =
    days === 0 ? 'Today' : days === -1 ? 'Yesterday' : days === 1 ? 'Tomorrow' : WEEKDAYS[date.getDay()];

  return `${day}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}
