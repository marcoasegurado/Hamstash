import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, spacing } from '@/theme';

/** Placeholder — the real Login screen is Step 4. */
export default function LoginScreen() {
  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <Text style={styles.brand}>Hamstash</Text>
        <Text style={styles.note}>Login screen comes in Step 4.</Text>
        <Link href="/signup" style={styles.link}>
          Go to Sign up
        </Link>
        <Link href="/" style={styles.link}>
          Preview tabs
        </Link>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  brand: {
    fontFamily: fonts.bold,
    fontSize: 32,
    color: colors.white,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.white,
    textDecorationLine: 'underline',
  },
});
