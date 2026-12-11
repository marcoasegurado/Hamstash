import { Check, Lock, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MotionSheet } from '@/components/ui/motion-sheet';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { AuthResult } from '@/hooks/use-auth';
import { MIN_PASSWORD_LENGTH } from '@/lib/validation';
import { colors, fonts, radii, spacing } from '@/theme';

type ChangePasswordSheetProps = {
  visible: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (currentPassword: string, newPassword: string) => Promise<AuthResult>;
};

/** Bottom sheet for changing the password from Settings (Step 18). */
export function ChangePasswordSheet({
  visible,
  isSaving,
  onClose,
  onSubmit,
}: ChangePasswordSheetProps) {
  const insets = useSafeAreaInsets();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Clearing here (instead of an effect) keeps the next open blank.
  function resetAndClose() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  }

  async function handleSubmit() {
    if (isSaving) return;

    setError(null);

    if (!currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`Your new password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (newPassword === currentPassword) {
      setError('Pick a password that is different from your current one.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords don’t match.');
      return;
    }

    const result = await onSubmit(currentPassword, newPassword);

    if (result.error) {
      setError(result.error);
      return;
    }

    Alert.alert('Password updated', 'Use your new password the next time you log in.');
    resetAndClose();
  }

  return (
    <MotionSheet
      visible={visible}
      onClose={resetAndClose}
      keyboardPadding
      backdropColor={colors.overlay}
      dismissLabel="Close the change password form"
      contentStyle={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
      <View style={styles.handle} />

          <View style={styles.titleRow}>
            <Text style={styles.title}>Change password</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              onPress={resetAndClose}
              activeScale={0.97}
              activeOpacity={0.7}
              style={styles.close}>
              <X size={18} color={colors.textMuted} strokeWidth={2.25} />
            </PressableScale>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Text style={styles.hint}>
              Use at least {MIN_PASSWORD_LENGTH} characters. You stay logged in on this phone.
            </Text>

            <Input
              label="Current password"
              icon={Lock}
              isPassword
              value={currentPassword}
              onChangeText={(value) => {
                setCurrentPassword(value);
                setError(null);
              }}
              placeholder="••••••••"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="next"
            />

            <Input
              label="New password"
              icon={Lock}
              isPassword
              value={newPassword}
              onChangeText={(value) => {
                setNewPassword(value);
                setError(null);
              }}
              placeholder="••••••••"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
            />

            <Input
              label="Confirm new password"
              icon={Lock}
              isPassword
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                setError(null);
              }}
              placeholder="••••••••"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={() => {
                void handleSubmit();
              }}
            />

            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}

            <Button
              label="Save new password"
              onPress={() => {
                void handleSubmit();
              }}
              loading={isSaving}
              rightIcon={<Check size={18} color={colors.white} strokeWidth={2.5} />}
            />
          </ScrollView>
    </MotionSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});
