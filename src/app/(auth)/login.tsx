import { Link } from 'expo-router';
import { ArrowRight, Lock, UserRound } from 'lucide-react-native';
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

export default function LoginScreen() {
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { onScroll, ensureVisible } = useKeyboardVisibleField(scrollRef);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (isSubmitting) return;

    setError(null);

    if (!identifier.trim()) {
      setError('Enter your username.');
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
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setIsSubmitting(true);
    const result = await signIn(identifier, password);
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
    }
    // On success the auth listener moves the user to the tabs.
  }

  return (
    <View style={styles.root}>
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
          <View style={styles.heading}>
            <Text style={styles.title}>Welcome back!</Text>
            <Text style={styles.subtitle}>See how much allowance you have left.</Text>
          </View>

          <Input
            label="Username"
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
            returnKeyType="next"
            onFocus={ensureVisible}
          />

          <View style={styles.passwordBlock}>
            <Input
              label="Password"
              icon={Lock}
              isPassword
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError(null);
              }}
              placeholder="••••••••"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              onFocus={ensureVisible}
            />

            <Link href="/forgot-password" style={styles.forgotLink}>
              Forgot password?
            </Link>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            label="Log in"
            onPress={handleSubmit}
            loading={isSubmitting}
            rightIcon={<ArrowRight size={18} color={colors.white} strokeWidth={2.25} />}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don’t have an account?</Text>
            <Link href="/signup" style={styles.footerLink}>
              Sign up
            </Link>
          </View>
        </View>

        <AuthDecorations />
      </ScrollView>
    </View>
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
  passwordBlock: {
    gap: spacing.sm,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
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
