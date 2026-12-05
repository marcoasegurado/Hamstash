import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Calendar, KeyRound, LogOut, Repeat2, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AllowanceSheet } from '@/components/settings/allowance-sheet';
import { ChangePasswordSheet } from '@/components/settings/change-password-sheet';
import { NotificationSettings } from '@/components/settings/notification-settings';
import { ProfileAvatar } from '@/components/settings/profile-avatar';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsRow } from '@/components/settings/settings-row';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useAllowance } from '@/hooks/use-allowance';
import { useAuth } from '@/hooks/use-auth';
import { formatShortDate, parseDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, signOut, changePassword } = useAuth();
  const { allowance, isLoading, isSaving, error, saveAllowance, refetch } = useAllowance();

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isPasswordSheetOpen, setIsPasswordSheetOpen] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const username = session?.user.user_metadata?.username;
  const accountLabel =
    typeof username === 'string' && username
      ? `@${username}`
      : (session?.user.email ?? 'Not signed in');

  const amountLabel = allowance ? formatCurrency(Number(allowance.amount)) : 'Not set yet';

  const nextDateLabel = allowance
    ? formatShortDate(parseDateOnly(allowance.next_date))
    : 'Not set yet';

  async function handleChangePassword(currentPassword: string, newPassword: string) {
    setIsSavingPassword(true);
    const result = await changePassword(currentPassword, newPassword);
    setIsSavingPassword(false);
    return result;
  }

  function confirmLogout() {
    Alert.alert('Log out?', 'You can log back in anytime with your username and password.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          void signOut();
        },
      },
    ]);
  }

  return (
    <View style={styles.root}>
      <SettingsHeader />

      <View style={[styles.sheet, { marginTop: insets.top + 116 }]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <ProfileAvatar />

            <View style={styles.profileTexts}>
              <Text style={styles.profileLabel}>Signed in as</Text>
              <Text style={styles.profileAccount} numberOfLines={1}>
                {accountLabel}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Allowance</Text>

            <View style={styles.card}>
              <SettingsRow
                icon={Wallet}
                title="Allowance amount"
                value={amountLabel}
                valueLoading={isLoading}
                onPress={() => setIsSheetOpen(true)}
              />
              <SettingsRow
                icon={Calendar}
                title="Next allowance date"
                value={nextDateLabel}
                valueLoading={isLoading}
                onPress={() => setIsSheetOpen(true)}
                showDivider
              />
            </View>

            {error ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{error}</Text>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel="Try loading your allowance again"
                  hitSlop={8}
                  activeScale={0.97}
                  activeOpacity={0.6}
                  onPress={() => {
                    void refetch();
                  }}>
                  <Text style={styles.retry}>Try again</Text>
                </PressableScale>
              </View>
            ) : null}
          </View>

          {allowance ? (
            <NotificationSettings
              nextDate={allowance.next_date}
              amountLabel={formatCurrency(Number(allowance.amount))}
            />
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>

            <View style={styles.card}>
              <SettingsRow
                icon={Repeat2}
                title="Recurring transactions"
                onPress={() => router.push('/recurring')}
              />
              <SettingsRow
                icon={KeyRound}
                title="Change password"
                onPress={() => setIsPasswordSheetOpen(true)}
                showDivider
              />
              <SettingsRow
                icon={LogOut}
                title="Log out"
                tone="danger"
                onPress={confirmLogout}
                showDivider
              />
            </View>
          </View>

          <Text style={styles.version}>Hamstash v{APP_VERSION}</Text>
        </ScrollView>
      </View>

      <AllowanceSheet
        visible={isSheetOpen}
        allowance={allowance}
        isSaving={isSaving}
        onClose={() => setIsSheetOpen(false)}
        onSubmit={saveAllowance}
      />

      <ChangePasswordSheet
        visible={isPasswordSheetOpen}
        isSaving={isSavingPassword}
        onClose={() => setIsPasswordSheetOpen(false)}
        onSubmit={handleChangePassword}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    ...shadows.sheet,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: 24,
    ...shadows.cardSoft,
  },
  profileTexts: {
    flex: 1,
    gap: spacing.xxs,
  },
  profileLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  profileAccount: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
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
  retry: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  version: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
    textAlign: 'center',
  },
});
