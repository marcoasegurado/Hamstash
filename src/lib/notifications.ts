import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { AllowanceWarningLevel } from '@/lib/allowance';
import { parseDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import { parseTime, type ReminderSettings } from '@/lib/reminder-settings';

/**
 * Local reminders (PLAN.md step 19). Every notification is scheduled on the
 * phone, so it still appears when the app is closed and no server is involved.
 */

export const REMINDER_CHANNEL_ID = 'reminders';

/** The allowance-day reminder lands in the morning. */
const ALLOWANCE_REMINDER_HOUR = 8;

export type ReminderPermission = 'granted' | 'denied' | 'undetermined';

/** Called once when the app starts: how to show a notification, plus the channel. */
export async function configureNotifications(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS !== 'android') return;

  try {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  } catch (error) {
    console.warn('Creating the notification channel failed:', error);
  }
}

export async function getReminderPermission(): Promise<ReminderPermission> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted' || status === 'denied' ? status : 'undetermined';
  } catch (error) {
    console.warn('Reading the notification permission failed:', error);
    return 'undetermined';
  }
}

export async function askReminderPermission(): Promise<boolean> {
  try {
    const { granted } = await Notifications.requestPermissionsAsync();
    return granted;
  } catch (error) {
    console.warn('Asking for the notification permission failed:', error);
    return false;
  }
}

export async function cancelAllReminders(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('Cancelling reminders failed:', error);
  }
}

type SyncRemindersInput = {
  settings: ReminderSettings;
  /** `YYYY-MM-DD` of the next allowance, or null when none is set yet. */
  nextDate: string | null;
  /** e.g. "₱2,000.00", so the reminder can name the amount. */
  amountLabel: string | null;
};

/**
 * Rebuilds the whole schedule from scratch. Convincing the OS to replace an
 * older reminder is fiddly, so cancelling first keeps this idempotent.
 */
export async function syncReminders({
  settings,
  nextDate,
  amountLabel,
}: SyncRemindersInput): Promise<void> {
  await cancelAllReminders();

  const permission = await getReminderPermission();
  if (permission !== 'granted') return;

  const allowanceDate = settings.allowanceReminder ? allowanceReminderDate(nextDate) : null;

  if (allowanceDate) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Allowance day 🐹',
        body: amountLabel
          ? `Your ${amountLabel} allowance starts today. Open Hamstash to begin the new period.`
          : 'Your next allowance starts today. Open Hamstash to set it up.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: allowanceDate,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  }

  if (settings.dailyReminder) {
    const { hour, minute } = parseTime(settings.dailyTime);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Log your spending',
        body: 'A minute now keeps your allowance accurate. Tap to add today’s expenses.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  }
}

/** 8 AM on the next allowance date, or null when that morning already passed. */
function allowanceReminderDate(nextDate: string | null): Date | null {
  if (!nextDate) return null;

  const date = parseDateOnly(nextDate);
  date.setHours(ALLOWANCE_REMINDER_HOUR, 0, 0, 0);

  return date.getTime() > Date.now() ? date : null;
}

type AllowanceAlertLevel = Exclude<AllowanceWarningLevel, 'ok'>;

/** The 20% / 10% / overspent alert (PLAN.md step 20). Fires right away. */
export async function notifyAllowanceLevel(
  level: AllowanceAlertLevel,
  left: number,
): Promise<void> {
  const amount = formatCurrency(Math.abs(left));

  const titles: Record<AllowanceAlertLevel, string> = {
    low: 'Allowance running low',
    critical: 'Almost out of allowance',
    overspent: 'You went over your allowance',
  };

  const bodies: Record<AllowanceAlertLevel, string> = {
    low: `You have ${amount} left, which is 20% or less of this allowance.`,
    critical: `Only ${amount} left, which is 10% or less of this allowance.`,
    overspent: `You are over by ${amount}. Open Hamstash to see where it went.`,
  };

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: titles[level],
        body: bodies[level],
      },
      // A one-second timer (instead of null) keeps the alert on our channel.
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  } catch (error) {
    console.warn('Showing the allowance alert failed:', error);
  }
}
