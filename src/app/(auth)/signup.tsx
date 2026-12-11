import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthEntryField } from '@/components/auth/auth-entry-field';
import { MoodMascot } from '@/components/larder/mood-mascot';
import { Perforation } from '@/components/larder/perforation';
import { Stamp } from '@/components/larder/stamp';
import { PressableScale } from '@/components/ui/pressable-scale';
import { PageTransition } from '@/components/ui/page-transition';
import { useAuth } from '@/hooks/use-auth';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useKeyboardVisibleField } from '@/hooks/use-keyboard-visible-field';
import {
  isValidEmail,
  isValidUsername,
  MIN_PASSWORD_LENGTH,
  USERNAME_RULES,
} from '@/lib/validation';
import { colors, fonts } from '@/theme';

export default function SignUpScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { onScroll, ensureVisible } = useKeyboardVisibleField(scrollRef);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (isSubmitting) return;

    setError(null);
    setNotice(null);

    if (!username.trim()) {
      setError('Pick a username.');
      return;
    }
    if (!isValidUsername(username)) {
      setError(USERNAME_RULES);
      return;
    }
    if (!email.trim()) {
      setError('Enter your email address.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords don’t match.');
      return;
    }

    setIsSubmitting(true);
    const result = await signUp({ username, email, password });
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      setNotice('Account created! Check your email to confirm it, then log in.');
    }
    // With confirmation off, the auth listener moves the user to the tabs.
  }

  return (
    <PageTransition style={styles.root}>
      {isFocused ? <StatusBar style="dark" /> : null}

      <View style={[styles.marginLine, styles.marginLeft]} pointerEvents="none" />
      <View style={[styles.marginLine, styles.marginRight]} pointerEvents="none" />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: keyboardHeight }]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <View style={styles.headerInner}>
            <View style={styles.topRow}>
              <Text style={styles.eyebrow} numberOfLines={1}>
                {'THE LARDER  /  FIRST ENTRY'}
              </Text>
              <Stamp label="NEW MEMBER" compact />
            </View>

            <Text style={styles.brand}>Hamstash</Text>

            <View style={styles.headlineWrap}>
              <Text style={styles.headline}>{'Make room for\nyour allowance.'}</Text>
              <View style={styles.mascot} pointerEvents="none" accessibilityElementsHidden>
                <MoodMascot mood="excited" width={92} height={92} />
              </View>
            </View>

            <Text style={styles.subtitle}>Start a ledger for the money you receive.</Text>
          </View>

          <View style={styles.perforation} pointerEvents="none">
            <Perforation />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.entryIndex}>{'ENTRY  /  NEW MEMBER'}</Text>
          <Text style={styles.title}>Create account</Text>

          <View style={styles.fields}>
            <AuthEntryField
              index="01"
              label="USERNAME"
              value={username}
              onChangeText={(value) => {
                setUsername(value);
                setError(null);
              }}
              placeholder="your username"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              hasError={Boolean(error) && !username.trim()}
              onFocus={ensureVisible}
            />

            <AuthEntryField
              index="02"
              label="EMAIL ADDRESS"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError(null);
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              hasError={Boolean(error) && Boolean(username.trim()) && !email.trim()}
              onFocus={ensureVisible}
            />

            <AuthEntryField
              index="03"
              label="PASSWORD"
              isPassword
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError(null);
              }}
              placeholder="••••••••••••"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              hasError={
                Boolean(error) && Boolean(email.trim()) && password.length === 0
              }
              onFocus={ensureVisible}
            />

            <AuthEntryField
              index="04"
              label="CONFIRM PASSWORD"
              isPassword
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                setError(null);
              }}
              placeholder="••••••••••••"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              hasError={Boolean(error) && password.length > 0 && !confirmPassword}
              onFocus={ensureVisible}
            />
          </View>

          <Text style={styles.note}>USE A PASSWORD YOU HAVEN’T USED ELSEWHERE.</Text>

          {error ? (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}

          {notice ? (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          ) : null}

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Create my ledger"
            accessibilityState={{ busy: isSubmitting, disabled: isSubmitting }}
            disabled={isSubmitting}
            activeScale={0.99}
            activeOpacity={0.85}
            onPress={handleSubmit}
            style={[styles.primary, isSubmitting && styles.primaryBusy]}>
            <Text style={styles.primaryLabel}>
              {isSubmitting ? 'CREATING…' : 'CREATE MY LEDGER'}
            </Text>
          </PressableScale>
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 18 }]}>
          <View style={styles.footerRule} />
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>ALREADY HAVE A LEDGER?</Text>
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel="Sign in"
              hitSlop={8}
              activeScale={0.98}
              activeOpacity={0.6}
              onPress={() => router.replace('/login')}>
              <Text style={styles.footerLink}>{'SIGN IN  →'}</Text>
            </PressableScale>
          </View>
        </View>
      </ScrollView>
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  marginLine: {
    position: 'absolute',
    top: 15,
    bottom: 15,
    width: 1,
    backgroundColor: colors.ledgerMargin,
  },
  marginLeft: {
    left: 13,
  },
  marginRight: {
    right: 14,
  },
  content: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: colors.sage,
  },
  headerInner: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  eyebrow: {
    flex: 1,
    minWidth: 0,
    marginTop: 3,
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.75,
    color: colors.ink,
  },
  brand: {
    marginTop: 2,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  headlineWrap: {
    position: 'relative',
    marginTop: 8,
  },
  headline: {
    width: 250,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  mascot: {
    position: 'absolute',
    top: 18,
    right: -8,
  },
  subtitle: {
    marginTop: 14,
    maxWidth: 235,
    fontFamily: fonts.monoRegular,
    fontSize: 8.2,
    lineHeight: 13,
    color: colors.ink,
  },
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
  body: {
    paddingTop: 26,
    paddingHorizontal: 20,
  },
  entryIndex: {
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.75,
    color: colors.ink,
  },
  title: {
    marginTop: 5,
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  fields: {
    marginTop: 12,
    gap: 6,
  },
  note: {
    marginTop: 12,
    fontFamily: fonts.monoRegular,
    fontSize: 7,
    lineHeight: 11,
    letterSpacing: 0.1,
    color: colors.inkMuted,
  },
  error: {
    marginTop: 8,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    color: colors.moneyOut,
  },
  notice: {
    marginTop: 8,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    color: colors.moss,
  },
  primary: {
    height: 54,
    marginTop: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.moss,
  },
  primaryBusy: {
    opacity: 0.72,
  },
  primaryLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.paper,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  footerRule: {
    height: 1,
    backgroundColor: colors.ledgerRule,
  },
  footerRow: {
    marginTop: 24,
    paddingLeft: 15,
    paddingRight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  footerText: {
    fontFamily: fonts.mono,
    fontSize: 7.5,
    lineHeight: 12,
    letterSpacing: 0.2,
    color: colors.inkMuted,
  },
  footerLink: {
    fontFamily: fonts.mono,
    fontSize: 7.8,
    lineHeight: 12,
    letterSpacing: 0.4,
    color: colors.moss,
  },
});
