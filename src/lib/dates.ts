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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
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
