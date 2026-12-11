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
  looksLikeEmail,
  USERNAME_RULES,
} from '@/lib/validation';
import { colors, fonts } from '@/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const router = useRouter();
  const isFocused = useIsFocused();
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
                {'THE LARDER  /  MEMBER ENTRY'}
              </Text>
              <Stamp label="MEMBER 01" compact />
            </View>

            <Text style={styles.brand}>Hamstash</Text>

            <View style={styles.headlineWrap}>
              <Text style={styles.headline}>{'Your stash,\nstill in place.'}</Text>
              <View style={styles.mascot} pointerEvents="none" accessibilityElementsHidden>
                <MoodMascot mood="happy" width={96} height={96} />
              </View>
            </View>

            <Text style={styles.subtitle}>Sign in to see what is left in the larder.</Text>
          </View>

          <View style={styles.perforation} pointerEvents="none">
            <Perforation />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.entryIndex}>{'ENTRY  /  01'}</Text>
          <Text style={styles.title}>Sign in</Text>

          <View style={styles.fields}>
            <AuthEntryField
              index="01"
              label="USERNAME OR EMAIL"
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
              hasError={Boolean(error) && !identifier.trim()}
              onFocus={ensureVisible}
            />

            <AuthEntryField
              index="02"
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
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              hasError={Boolean(error) && Boolean(identifier.trim()) && !password}
              onFocus={ensureVisible}
            />
          </View>

          <PressableScale
            accessibilityRole="link"
            accessibilityLabel="Forgot password"
            hitSlop={8}
            activeScale={0.98}
            activeOpacity={0.6}
            onPress={() => router.push('/forgot-password')}
            style={styles.forgot}>
            <Text style={styles.forgotText}>FORGOT PASSWORD?</Text>
          </PressableScale>

          {error ? (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Open my larder"
            accessibilityState={{ busy: isSubmitting, disabled: isSubmitting }}
            disabled={isSubmitting}
            activeScale={0.99}
            activeOpacity={0.85}
            onPress={handleSubmit}
            style={[styles.primary, isSubmitting && styles.primaryBusy]}>
            <Text style={styles.primaryLabel}>
              {isSubmitting ? 'OPENING…' : 'OPEN MY LARDER'}
            </Text>
          </PressableScale>

          <Text style={styles.privacy}>YOUR LEDGER IS PRIVATE TO YOUR ACCOUNT.</Text>
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 18 }]}>
          <View style={styles.footerRule} />
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>NEW TO HAMSTASH?</Text>
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel="Create an account"
              hitSlop={8}
              activeScale={0.98}
              activeOpacity={0.6}
              onPress={() => router.push('/signup')}>
              <Text style={styles.footerLink}>{'CREATE AN ACCOUNT  →'}</Text>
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
    paddingBottom: 36,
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
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.45,
    color: colors.ink,
  },
  mascot: {
    position: 'absolute',
    top: 2,
    right: -6,
  },
  subtitle: {
    marginTop: 20,
    maxWidth: 235,
    fontFamily: fonts.monoRegular,
    fontSize: 8.5,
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
    paddingTop: 24,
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
    marginTop: 3,
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  fields: {
    marginTop: 12,
    gap: 14,
  },
  forgot: {
    alignSelf: 'flex-end',
    paddingVertical: 4,
    marginTop: 6,
  },
  forgotText: {
    fontFamily: fonts.mono,
    fontSize: 7.5,
    lineHeight: 11,
    letterSpacing: 0.4,
    color: colors.moss,
  },
  error: {
    marginTop: 6,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    color: colors.moneyOut,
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
  privacy: {
    marginTop: 22,
    fontFamily: fonts.monoRegular,
    fontSize: 7.3,
    lineHeight: 11,
    letterSpacing: 0.2,
    textAlign: 'center',
    color: colors.inkMuted,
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
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  footerText: {
    fontFamily: fonts.mono,
    fontSize: 7.8,
    lineHeight: 12,
    letterSpacing: 0.35,
    color: colors.inkMuted,
  },
  footerLink: {
    fontFamily: fonts.mono,
    fontSize: 7.8,
    lineHeight: 12,
    letterSpacing: 0.25,
    color: colors.moss,
  },
});
