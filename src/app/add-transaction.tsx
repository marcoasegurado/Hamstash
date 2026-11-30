import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, radii, spacing, typography } from '@/theme';

/** Placeholder — the real Add transaction screen is Step 8. */
export default function AddTransactionScreen() {
  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safe}>
        <Text style={styles.title}>Add transaction</Text>
        <Text style={styles.note}>
          The expense / income form arrives in Step 8. Swipe down or press back to close.
        </Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safe: {
    flex: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    fontSize: 24,
    lineHeight: 30,
  },
  note: {
    ...typography.bodySmall,
    color: colors.textMuted,
    backgroundColor: colors.white,
    borderRadius: radii.row,
    borderWidth: 1,
    borderColor: colors.pill,
    padding: spacing.lg,
  },
});
