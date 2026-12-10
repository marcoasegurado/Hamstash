import { Link, useRouter } from 'expo-router';
import { ArrowRight, UserRound } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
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
import { PressableScale } from '@/components/ui/pressable-scale';
import { PageTransition } from '@/components/ui/page-transition';
import { useAuth } from '@/hooks/use-auth';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useKeyboardVisibleField } from '@/hooks/use-keyboard-visible-field';
import {
  isValidEmail,
  isValidUsername,
  looksLikeEmail,
  USERNAME_RULES,
} from '@/lib/validation';
import { colors, fonts, radii, spacing, typography } from '@/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { requestPasswordReset } = useAuth();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { onScroll, ensureVisible } = useKeyboardVisibleField(scrollRef);

  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit() {
    if (isSending) return;

    setError(null);

    if (!identifier.trim()) {
      setError('Enter your username or email.');
      return;
    }
    if (looksLikeEmail(identifier)) {
      if (!isValidEmail(identifier)) {
        setError('Enter a valid email address.');
        return;
      }
    } else if (!isValidUsername(identifier)) {
      setError(USERNAME_RULES);
      return;
    }

    setIsSending(true);
    const result = await requestPasswordReset(identifier);
    setIsSending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setIsSent(true);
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
          {isSent ? (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>Check your email</Text>
                <Text style={styles.subtitle}>
                  If an account exists for what you entered, we sent a reset link to its recovery
                  email. The link opens Hamstash so you can pick a new password.
                </Text>
              </View>

              <Button
                label="Back to log in"
                onPress={() => router.replace('/login')}
                rightIcon={<ArrowRight size={18} color={colors.white} strokeWidth={2.25} />}
              />

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Use a different username"
                hitSlop={8}
                activeScale={0.97}
                activeOpacity={0.6}
                onPress={() => {
                  setIsSent(false);
                  setIdentifier('');
                }}>
                <Text style={styles.secondaryLink}>Try a different username or email</Text>
              </PressableScale>
            </>
          ) : (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>Forgot password?</Text>
                <Text style={styles.subtitle}>
                  Enter your username or email and we’ll send a reset link to the account’s
                  recovery email.
                </Text>
              </View>

              <Input
                label="Username or email"
                icon={UserRound}
                value={identifier}
                onChangeText={(value) => {
                  setIdentifier(value);
                  setError(null);
                }}
                placeholder="your username"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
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
                label="Send reset link"
                onPress={handleSubmit}
                loading={isSending}
                rightIcon={<ArrowRight size={18} color={colors.white} strokeWidth={2.25} />}
              />

              <View style={styles.footer}>
                <Text style={styles.footerText}>Remembered it?</Text>
                <Link href="/login" style={styles.footerLink}>
                  Log in
                </Link>
              </View>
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
  secondaryLink: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primary,
    textAlign: 'center',
  },
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingTop: spacing.lg,
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  footerLink: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.primary,
  },
});
