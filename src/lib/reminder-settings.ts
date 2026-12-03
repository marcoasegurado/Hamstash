import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Per-phone reminder preferences (PLAN.md step 19). They live on the device
 * instead of Supabase: a notification schedule belongs to this phone, so there
 * is nothing to sync.
 */
export type ReminderSettings = {
  /** "Allowance day" reminder on the morning of the next allowance date. */
  allowanceReminder: boolean;
  /** Optional daily "log your spending" reminder. */
  dailyReminder: boolean;
  /** `HH:MM` in 24-hour time. */
  dailyTime: string;
  /** True once the permission dialog has been shown for this account. */
  hasAskedPermission: boolean;
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  allowanceReminder: true,
  dailyReminder: false,
  dailyTime: '20:00',
  hasAskedPermission: false,
};

const KEY_PREFIX = '@hamstash/reminders/v1';

function keyFor(userId: string): string {
  return `${KEY_PREFIX}/${userId}`;
}

export async function readReminderSettings(userId: string): Promise<ReminderSettings> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    if (!raw) return DEFAULT_REMINDER_SETTINGS;

    const stored = JSON.parse(raw) as Partial<ReminderSettings>;
    return { ...DEFAULT_REMINDER_SETTINGS, ...stored };
  } catch (error) {
    console.warn('Reading reminder settings failed:', error);
    return DEFAULT_REMINDER_SETTINGS;
  }
}

/** Returns false when the phone refused to save, so the UI can say so. */
export async function writeReminderSettings(
  userId: string,
  settings: ReminderSettings,
): Promise<boolean> {
  try {
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(settings));
    return true;
  } catch (error) {
    console.warn('Saving reminder settings failed:', error);
    return false;
  }
}

export function parseTime(value: string): { hour: number; minute: number } {
  const [rawHour = 20, rawMinute = 0] = value.split(':').map(Number);

  const hour = Number.isInteger(rawHour) && rawHour >= 0 && rawHour <= 23 ? rawHour : 20;
  const minute = Number.isInteger(rawMinute) && rawMinute >= 0 && rawMinute <= 59 ? rawMinute : 0;

  return { hour, minute };
}

/** "8:00 PM" for the Settings row. */
export function formatTimeLabel(value: string): string {
  const { hour, minute } = parseTime(value);
  const suffix = hour < 12 ? 'AM' : 'PM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;

  return `${displayHour}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/** `HH:MM` from a Date, for the time picker. */
export function toTimeString(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
