import { AlarmClock, BellRing, Clock } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { ReminderTimePicker } from '@/components/settings/reminder-time-picker';
import { SettingsPreferenceRow } from '@/components/settings/settings-preference-row';
import { SettingsSection } from '@/components/settings/settings-section';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Skeleton } from '@/components/ui/skeleton';
import { useReminders } from '@/hooks/use-reminders';
import { formatTimeLabel, parseTime, toTimeString } from '@/lib/reminder-settings';
import { colors, fonts } from '@/theme';

type NotificationSettingsProps = {
  /** `YYYY-MM-DD` of the next allowance, or null when none is set yet. */
  nextDate: string | null;
  /** e.g. "₱2,000.00", used in the reminder text. */
  amountLabel: string | null;
};

/**
 * The notification preferences, folded into the Keeper's Record as a numbered
 * section so the two toggles and the reminder time keep the same ledger rhythm.
 */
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
      <SettingsSection number="04" title="NOTIFICATIONS">
        <SettingsPreferenceRow
          number="01"
          icon={BellRing}
          title="Allowance-day reminder"
          description="Morning of your next allowance date"
          trailing={<Skeleton width={38} height={22} radius={11} color={colors.inkWash} />}
        />
        <SettingsPreferenceRow
          number="02"
          icon={AlarmClock}
          title="Daily reminder"
          description="A nudge to log what you spent"
          trailing={<Skeleton width={38} height={22} radius={11} color={colors.inkWash} />}
        />
        <View style={styles.endRule} />
      </SettingsSection>
    );
  }

  return (
    <SettingsSection number="04" title="NOTIFICATIONS">
      <SettingsPreferenceRow
        number="01"
        icon={BellRing}
        title="Allowance-day reminder"
        description="Morning of your next allowance date"
        trailing={
          <Switch
            accessibilityLabel="Allowance-day reminder"
            value={settings.allowanceReminder}
            onValueChange={(next) => {
              void updateSettings({ allowanceReminder: next });
            }}
            trackColor={{ false: colors.ledgerRule, true: colors.ink }}
            thumbColor={colors.paper}
            ios_backgroundColor={colors.ledgerRule}
          />
        }
      />

      <SettingsPreferenceRow
        number="02"
        icon={AlarmClock}
        title="Daily reminder"
        description="A nudge to log what you spent"
        trailing={
          <Switch
            accessibilityLabel="Daily reminder"
            value={settings.dailyReminder}
            onValueChange={(next) => {
              void updateSettings({ dailyReminder: next });
            }}
            trackColor={{ false: colors.ledgerRule, true: colors.ink }}
            thumbColor={colors.paper}
            ios_backgroundColor={colors.ledgerRule}
          />
        }
      />

      {settings.dailyReminder ? (
        <SettingsPreferenceRow
          number="03"
          icon={Clock}
          title="Reminder time"
          description="When the daily nudge arrives"
          value={formatTimeLabel(settings.dailyTime)}
          onPress={() => setShowTimePicker(true)}
        />
      ) : null}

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
            <Text style={styles.bannerLink}>OPEN PHONE SETTINGS</Text>
          </PressableScale>
        </View>
      ) : null}

      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      <View style={styles.endRule} />

      <ReminderTimePicker
        visible={showTimePicker}
        value={timeValue}
        onChange={(date) => {
          void updateSettings({ dailyTime: toTimeString(date) });
        }}
        onClose={() => setShowTimePicker(false)}
      />
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  endRule: {
    height: 1,
    marginTop: 8,
    backgroundColor: colors.ink,
  },
  banner: {
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.moneyOut,
  },
  bannerText: {
    fontFamily: fonts.monoRegular,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.moneyOut,
  },
  bannerLink: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.5,
    color: colors.moneyOut,
  },
  error: {
    marginTop: 10,
    fontFamily: fonts.monoRegular,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.moneyOut,
  },
});
