import { LogOut } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PlaceholderNote, ScreenPlaceholder } from '@/components/screen-placeholder';
import { Button } from '@/components/ui/button';
import { useAllowance } from '@/hooks/use-allowance';
import { useAuth } from '@/hooks/use-auth';
import { toDateOnly } from '@/lib/allowance';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, radii, spacing } from '@/theme';

/** Placeholder — the real Settings screen is Step 11. */
export default function SettingsScreen() {
  const { signOut } = useAuth();
  const { summary, saveAllowance, isSaving, error } = useAllowance();

  async function saveTestAllowance() {
    const today = new Date();
    const next = new Date(today);
    next.setDate(next.getDate() + 7);

    await saveAllowance({
      amount: 2000,
      receivedDate: toDateOnly(today),
      nextDate: toDateOnly(next),
    });
  }

  return (
    <ScreenPlaceholder title="Settings" subtitle="Your account and allowance.">
      <PlaceholderNote>
        Account email, allowance settings and logout arrive in Step 11. For now, use the buttons
        below to test logging out and saving an allowance.
      </PlaceholderNote>

      {__DEV__ ? (
        <View style={styles.devCard}>
          <Text style={styles.devTitle}>Allowance test (dev only)</Text>
          {summary ? (
            <Text style={styles.devText}>
              {formatCurrency(summary.left)} left · {formatCurrency(summary.spent)} spent ·{' '}
              {summary.daysLabel}
            </Text>
          ) : (
            <Text style={styles.devText}>No allowance saved for this account yet.</Text>
          )}
          {error ? <Text style={styles.devError}>{error}</Text> : null}
          <Button
            label={isSaving ? 'Saving…' : 'Save test allowance (₱2,000)'}
            onPress={() => {
              void saveTestAllowance();
            }}
            loading={isSaving}
          />
        </View>
      ) : null}

      <Button
        label="Log out"
        onPress={() => {
          void signOut();
        }}
        rightIcon={<LogOut size={18} color={colors.white} strokeWidth={2.25} />}
      />
    </ScreenPlaceholder>
  );
}

const styles = StyleSheet.create({
  devCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  devTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.text,
  },
  devText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  devError: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});
