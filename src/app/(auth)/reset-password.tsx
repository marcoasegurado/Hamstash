import { useRouter } from 'expo-router';
import { ArrowRight, Check, Lock } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthDecorations } from '@/components/auth/auth-decorations';
import { AuthHeader } from '@/components/auth/auth-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageTransition } from '@/components/ui/page-transition';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useKeyboardVisibleField } from '@/hooks/use-keyboard-visible-field';
import { usePasswordRecovery } from '@/hooks/use-password-recovery';
import { MIN_PASSWORD_LENGTH } from '@/lib/validation';
import { colors, fonts, radii, spacing, typography } from '@/theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { onScroll, ensureVisible } = useKeyboardVisibleField(scrollRef);

  const { status, error: saveError, isSubmitting, savePassword } = usePasswordRecovery();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const error = formError ?? saveError;

  async function handleSubmit() {
    if (isSubmitting) return;

    setFormError(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setFormError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setFormError('The passwords don’t match.');
      return;
    }

    await savePassword(password);
  }

  return (
    <PageTransition style={styles.root}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: keyboardHeight }]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <AuthHeader />

        <View style={[styles.card, { paddingBottom: insets.bottom + spacing.xxl }]}>
          {status === 'checking' ? (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.subtitle}>Checking your reset link…</Text>
            </View>
          ) : status === 'invalid' ? (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>Link expired</Text>
                <Text style={styles.subtitle}>
                  This reset link has expired or was already used. Request a new one to continue.
                </Text>
              </View>

              <Button
                label="Request a new link"
                onPress={() => router.replace('/forgot-password')}
                rightIcon={<ArrowRight size={18} color={colors.white} strokeWidth={2.25} />}
              />
            </>
          ) : status === 'done' ? (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>Password updated</Text>
                <Text style={styles.subtitle}>
                  Log in with your new password to get back to your allowance.
                </Text>
              </View>

              <Button
                label="Back to log in"
                onPress={() => router.replace('/login')}
                rightIcon={<ArrowRight size={18} color={colors.white} strokeWidth={2.25} />}
              />
            </>
          ) : (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>New password</Text>
                <Text style={styles.subtitle}>Pick a new password for your account.</Text>
              </View>

              <Input
                label="New password"
                icon={Lock}
                isPassword
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setFormError(null);
                }}
                placeholder="••••••••"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                onFocus={ensureVisible}
              />

              <Input
                label="Confirm new password"
                icon={Lock}
                isPassword
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setFormError(null);
                }}
                placeholder="••••••••"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                onFocus={ensureVisible}
              />

              {error ? (
                <Text style={styles.error} accessibilityLiveRegion="polite">
                  {error}
                </Text>
              ) : null}

              <Button
                label="Save new password"
                onPress={handleSubmit}
                loading={isSubmitting}
                rightIcon={<Check size={18} color={colors.white} strokeWidth={2.5} />}
              />
            </>
          )}
        </View>

        <AuthDecorations />
      </ScrollView>
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flexGrow: 1,
  },
  card: {
    flexGrow: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.giant + spacing.sm,
    gap: spacing.xl,
  },
  heading: {
    alignItems: 'center',
    gap: 6,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});
