import Constants from 'expo-constants';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Lock, LogOut, Repeat2, WifiOff } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AllowanceSheet } from '@/components/settings/allowance-sheet';
import { ChangePasswordSheet } from '@/components/settings/change-password-sheet';
import { NotificationSettings } from '@/components/settings/notification-settings';
import { SettingsAccountCard } from '@/components/settings/settings-account-card';
import { SettingsAllowancePanel } from '@/components/settings/settings-allowance-panel';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsPreferenceRow } from '@/components/settings/settings-preference-row';
import { SettingsSection } from '@/components/settings/settings-section';
import { PageTransition } from '@/components/ui/page-transition';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useAllowance } from '@/hooks/use-allowance';
import { useAuth } from '@/hooks/use-auth';
import { formatStampDate, parseDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import { countQueuedChanges } from '@/lib/offline-queue';
import { colors, fonts } from '@/theme';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, signOut, changePassword } = useAuth();
  const { allowance, isLoading, isSaving, isOffline, error, saveAllowance, refetch } = useAllowance();

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isPasswordSheetOpen, setIsPasswordSheetOpen] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(true);

  // Keep the light status bar from the other tabs from leaking onto paper.
  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  const username = session?.user.user_metadata?.username;
  const accountLabel =
    typeof username === 'string' && username
      ? `@${username}`
      : (session?.user.email ?? 'Not signed in');

  const amountLabel = allowance ? formatCurrency(Number(allowance.amount)) : 'Not set yet';
  const nextDateLabel = allowance
    ? formatStampDate(parseDateOnly(allowance.next_date))
    : 'Not set yet';

  async function handleChangePassword(currentPassword: string, newPassword: string) {
    setIsSavingPassword(true);
    const result = await changePassword(currentPassword, newPassword);
    setIsSavingPassword(false);
    return result;
  }

  async function confirmLogout() {
    const userId = session?.user.id ?? null;
    // Entries saved offline live only on this phone, so they must not be lost silently.
    const queued = userId ? await countQueuedChanges(userId) : 0;

    if (queued > 0) {
      Alert.alert(
        'Entries are still waiting to sync',
        `${queued} ${queued === 1 ? 'change has' : 'changes have'} not reached the ledger yet. ` +
          'Signing out now removes them from this phone.',
        [
          { text: 'Keep me signed in', style: 'cancel' },
          {
            text: 'Sign out anyway',
            style: 'destructive',
            onPress: () => {
              void signOut();
            },
          },
        ],
      );
      return;
    }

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
    <PageTransition style={styles.root}>
      <View pointerEvents="none" style={[styles.marginLeft, { top: insets.top + 16 }]} />
      <View pointerEvents="none" style={[styles.marginRight, { top: insets.top + 16 }]} />

      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <SettingsHeader />

        {isOffline ? (
          <View style={styles.offline}>
            <WifiOff size={12} color={colors.inkMuted} strokeWidth={1.8} />
            <Text style={styles.offlineText}>Offline · showing saved data</Text>
          </View>
        ) : null}

        <View style={styles.body}>
          <SettingsSection number="01" title="ACCOUNT">
            <SettingsAccountCard accountLabel={accountLabel} />
          </SettingsSection>

          <SettingsSection number="02" title="ALLOWANCE RULES">
            <SettingsAllowancePanel
              amountLabel={amountLabel}
              nextDateLabel={nextDateLabel}
              isLoading={isLoading}
              onPress={() => setIsSheetOpen(true)}
            />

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
                  <Text style={styles.bannerLink}>TRY AGAIN</Text>
                </PressableScale>
              </View>
            ) : null}
          </SettingsSection>

          <SettingsSection number="03" title="PREFERENCES">
            <SettingsPreferenceRow
              number="01"
              icon={Repeat2}
              title="Recurring transactions"
              description="Weekly and monthly entries"
              onPress={() => router.push('/recurring')}
            />
            <SettingsPreferenceRow
              number="02"
              icon={Lock}
              title="Change password"
              description="Update your account password"
              onPress={() => setIsPasswordSheetOpen(true)}
            />
            <View style={styles.sectionRule} />
          </SettingsSection>

          {allowance ? (
            <NotificationSettings
              nextDate={allowance.next_date}
              amountLabel={formatCurrency(Number(allowance.amount))}
            />
          ) : null}

          <Text style={styles.caption}>SECURITY AND SCHEDULE CONTROLS</Text>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Sign out of Hamstash"
            onPress={() => {
              void confirmLogout();
            }}
            activeScale={0.98}
            activeOpacity={0.7}
            style={styles.signOut}>
            <LogOut size={18} color={colors.moneyOut} strokeWidth={2} />
            <Text style={styles.signOutLabel}>SIGN OUT OF HAMSTASH</Text>
          </PressableScale>

          <Text style={styles.version}>HAMSTASH v{APP_VERSION}</Text>
        </View>
      </ScrollView>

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

      {isFocused ? <StatusBar style="dark" /> : null}
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  marginLeft: {
    position: 'absolute',
    left: 13,
    bottom: 16,
    width: 1,
    backgroundColor: colors.ledgerMargin,
  },
  marginRight: {
    position: 'absolute',
    right: 13,
    bottom: 16,
    width: 1,
    backgroundColor: colors.ledgerMargin,
  },
  content: {
    paddingBottom: 28,
  },
  body: {
    paddingHorizontal: 20,
  },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 10,
  },
  offlineText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.4,
    color: colors.inkMuted,
  },
  sectionRule: {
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
  caption: {
    marginTop: 12,
    fontFamily: fonts.monoRegular,
    fontSize: 7.5,
    lineHeight: 11,
    letterSpacing: 0.25,
    color: colors.inkMuted,
  },
  signOut: {
    minHeight: 48,
    marginTop: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  signOutLabel: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.5,
    color: colors.moneyOut,
  },
  version: {
    marginTop: 18,
    textAlign: 'center',
    fontFamily: fonts.monoRegular,
    fontSize: 7.5,
    lineHeight: 11,
    letterSpacing: 0.3,
    color: colors.inkMuted,
  },
});
