import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, layout, radii, spacing, typography } from '@/theme';

type ScreenPlaceholderProps = {
  title: string;
  subtitle?: string;
  children?: ReactNode;
};

/** Temporary purple-header shell used until each real screen is built. */
export function ScreenPlaceholder({ title, subtitle, children }: ScreenPlaceholderProps) {
  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </SafeAreaView>

      <View style={styles.sheet}>{children}</View>
    </View>
  );
}

export function PlaceholderNote({ children }: { children: ReactNode }) {
  return (
    <View style={styles.noteCard}>
      <Text style={styles.noteText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  title: {
    ...typography.title,
    color: colors.white,
    fontSize: 22,
    lineHeight: 28,
  },
  subtitle: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    marginTop: 2,
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    gap: spacing.md,
  },
  noteCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.pill,
    padding: spacing.xl,
  },
  noteText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
});
