import { AlarmClock, BellRing, Clock } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { ReminderTimePicker } from '@/components/settings/reminder-time-picker';
import { SettingsRow } from '@/components/settings/settings-row';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Skeleton } from '@/components/ui/skeleton';
import { useReminders } from '@/hooks/use-reminders';
import { formatTimeLabel, parseTime, toTimeString } from '@/lib/reminder-settings';
import { colors, fonts, radii, spacing } from '@/theme';

type NotificationSettingsProps = {
  /** `YYYY-MM-DD` of the next allowance, or null when none is set yet. */
  nextDate: string | null;
  /** e.g. "₱2,000.00", used in the reminder text. */
  amountLabel: string | null;
};

/** Notifications card on Settings (Step 19 — no Figma node, mirrors the other cards). */
export function NotificationSettings({ nextDate, amountLabel }: NotificationSettingsProps) {
  const { settings, permission, isLoading, error, updateSettings, openSystemSettings } =
    useReminders({ nextDate, amountLabel });

  const [showTimePicker, setShowTimePicker] = useState(false);

  const dailyTime = settings?.dailyTime ?? '20:00';
  const timeValue = useMemo(() => {
    const { hour, minute } = parseTime(dailyTime);
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return date;
  }, [dailyTime]);

  if (isLoading || !settings) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Skeleton width={40} height={40} radius={14} />
            <View style={styles.texts}>
              <Skeleton width={150} height={13} />
              <Skeleton width={110} height={11} delay={120} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notifications</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.iconCircle}>
            <BellRing size={20} color={colors.primary} strokeWidth={2} />
          </View>

          <View style={styles.texts}>
            <Text style={styles.title}>Allowance-day reminder</Text>
            <Text style={styles.value}>Morning of your next allowance date</Text>
          </View>

          <Switch
            accessibilityLabel="Allowance-day reminder"
            value={settings.allowanceReminder}
            onValueChange={(next) => {
              void updateSettings({ allowanceReminder: next });
            }}
            trackColor={{ false: colors.pill, true: colors.primary }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.pill}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View style={styles.iconCircle}>
            <AlarmClock size={20} color={colors.primary} strokeWidth={2} />
          </View>

          <View style={styles.texts}>
            <Text style={styles.title}>Daily reminder</Text>
            <Text style={styles.value}>A nudge to log what you spent</Text>
          </View>

          <Switch
            accessibilityLabel="Daily reminder"
            value={settings.dailyReminder}
            onValueChange={(next) => {
              void updateSettings({ dailyReminder: next });
            }}
            trackColor={{ false: colors.pill, true: colors.primary }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.pill}
          />
        </View>

        {settings.dailyReminder ? (
          <SettingsRow
            icon={Clock}
            title="Reminder time"
            value={formatTimeLabel(settings.dailyTime)}
            onPress={() => setShowTimePicker(true)}
            showDivider
          />
        ) : null}
      </View>

      {permission === 'denied' ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Notifications are turned off for Hamstash. Allow them in your phone settings to get
            reminders.
          </Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Open phone settings"
            hitSlop={8}
            activeScale={0.97}
            activeOpacity={0.6}
            onPress={openSystemSettings}>
            <Text style={styles.bannerLink}>Open phone settings</Text>
          </PressableScale>
        </View>
      ) : null}

      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      <ReminderTimePicker
        visible={showTimePicker}
        value={timeValue}
        onChange={(date) => {
          void updateSettings({ dailyTime: toTimeString(date) });
        }}
        onClose={() => setShowTimePicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.tight,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  card: {
    overflow: 'hidden',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.pill,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  value: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.pill,
  },
  banner: {
    gap: spacing.xs,
    padding: spacing.md,
    backgroundColor: colors.expenseTint,
    borderRadius: radii.md,
  },
  bannerText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  bannerLink: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});
