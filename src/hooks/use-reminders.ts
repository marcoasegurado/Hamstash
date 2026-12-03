import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';

import { useAppResume } from '@/hooks/use-app-resume';
import { useAuth } from '@/hooks/use-auth';
import {
  askReminderPermission,
  getReminderPermission,
  syncReminders,
  type ReminderPermission,
} from '@/lib/notifications';
import {
  readReminderSettings,
  writeReminderSettings,
  type ReminderSettings,
} from '@/lib/reminder-settings';

type UseRemindersInput = {
  /** `YYYY-MM-DD` of the next allowance, or null when none is set yet. */
  nextDate: string | null;
  /** e.g. "₱2,000.00", used in the reminder text. */
  amountLabel: string | null;
};

export type UseRemindersResult = {
  settings: ReminderSettings | null;
  permission: ReminderPermission;
  isLoading: boolean;
  error: string | null;
  /** Saves the change and rebuilds the schedule. */
  updateSettings: (patch: Partial<ReminderSettings>) => Promise<void>;
  /** Opens Hamstash's page in the phone settings. */
  openSystemSettings: () => void;
};

/**
 * Owns the two local reminders (PLAN.md step 19). Lives on the Settings screen,
 * so the permission dialog can only appear after the user has an allowance.
 */
export function useReminders({ nextDate, amountLabel }: UseRemindersInput): UseRemindersResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [settings, setSettings] = useState<ReminderSettings | null>(null);
  const [permission, setPermission] = useState<ReminderPermission>('undetermined');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAsking = useRef(false);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    void Promise.all([readReminderSettings(userId), getReminderPermission()]).then(
      ([stored, current]) => {
        if (!isActive) return;
        setSettings(stored);
        setPermission(current);
        setIsLoading(false);
      },
    );

    return () => {
      isActive = false;
    };
  }, [userId]);

  // Ask for permission only once an allowance exists — never on first launch.
  useEffect(() => {
    if (!userId || !settings || !nextDate) return;
    if (settings.hasAskedPermission || permission !== 'undetermined' || isAsking.current) return;

    isAsking.current = true;

    void (async () => {
      const granted = await askReminderPermission();

      const next: ReminderSettings = {
        ...settings,
        hasAskedPermission: true,
        // Nothing can fire without permission, so do not show a reminder as on.
        allowanceReminder: granted ? settings.allowanceReminder : false,
      };

      if (!(await writeReminderSettings(userId, next))) {
        setError('Could not save your reminder settings on this phone.');
      }

      setSettings(next);
      setPermission(await getReminderPermission());
      isAsking.current = false;
    })();
  }, [nextDate, permission, settings, userId]);

  // Rebuild the phone's schedule whenever the settings, dates or permission change.
  useEffect(() => {
    if (!settings) return;

    void syncReminders({ settings, nextDate, amountLabel }).catch(() => {
      setError('Could not schedule reminders on this phone.');
    });
  }, [amountLabel, nextDate, permission, settings]);

  const updateSettings = useCallback(
    async (patch: Partial<ReminderSettings>) => {
      if (!userId || !settings) return;

      const next = { ...settings, ...patch };
      setSettings(next);
      setError(null);

      if (!(await writeReminderSettings(userId, next))) {
        setError('Could not save your reminder settings on this phone.');
      }
    },
    [settings, userId],
  );

  const openSystemSettings = useCallback(() => {
    void Linking.openSettings().catch(() => undefined);
  }, []);

  // The permission may have been changed in the phone settings while away.
  useAppResume(() => {
    void getReminderPermission().then(setPermission);
  });

  return { settings, permission, isLoading, error, updateSettings, openSystemSettings };
}
