import { Calendar } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import type { AllowanceSummary } from '@/lib/allowance';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, radii, shadows, spacing } from '@/theme';

type AllowanceCardProps = {
  summary: AllowanceSummary;
};

/** Allowance left, days-to-go pill and progress bar (Figma node 4:21). */
export function AllowanceCard({ summary }: AllowanceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Allowance left</Text>

        <View style={styles.daysPill}>
          <Calendar size={14} color={colors.primary} strokeWidth={2} />
          <Text style={styles.daysText} numberOfLines={1}>
            {summary.daysLabel}
          </Text>
        </View>
      </View>

      <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
        {formatCurrency(summary.left)}
      </Text>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(summary.progress * 100)}%` }]} />
      </View>

      <View style={styles.captionRow}>
        <Text style={styles.caption}>Spent {formatCurrency(summary.spent)}</Text>
        <Text style={styles.captionMuted}>of {formatCurrency(summary.amount)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg + 2,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  daysPill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.micro,
    paddingHorizontal: spacing.tight,
    paddingVertical: 5,
    backgroundColor: colors.pill,
    borderRadius: radii.pill,
  },
  daysText: {
    flexShrink: 1,
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.primary,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 46,
    color: colors.primaryDark,
  },
  track: {
    height: 12,
    overflow: 'hidden',
    backgroundColor: colors.pill,
    borderRadius: 6,
  },
  fill: {
    height: 12,
    backgroundColor: colors.primary,
    borderRadius: 6,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  captionMuted: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
  },
});
