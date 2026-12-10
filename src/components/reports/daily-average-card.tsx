import { StyleSheet, Text, View } from 'react-native';

import { AnimatedValue } from '@/components/ui/animated-value';
import { formatCurrency } from '@/lib/formatters';
import type { ReportDailyAverage } from '@/lib/reports';
import { colors, fonts, radii, spacing } from '@/theme';

type DailyAverageCardProps = {
  average: ReportDailyAverage;
  previousMonthLabel: string;
};

function deltaLabel(value: number): string {
  if (value === 0) return `— ${formatCurrency(0)}`;
  return `${value < 0 ? '↓' : '↑'} ${formatCurrency(Math.abs(value))}`;
}

/** Purple daily-average summary (Figma node 46:298). */
export function DailyAverageCard({ average, previousMonthLabel }: DailyAverageCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Text style={styles.label}>Daily average</Text>
        <View style={styles.valueRow}>
          <AnimatedValue value={formatCurrency(average.current)} style={styles.valueWrap}>
            {(label) => (
              <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
                {label}
              </Text>
            )}
          </AnimatedValue>
          <Text style={styles.perDay}>/ day</Text>
        </View>
        <Text style={styles.range}>{average.rangeLabel}</Text>
      </View>

      <View style={styles.spacer} />

      <View style={styles.right}>
        <View style={styles.pill}>
          <Text style={styles.delta}>{deltaLabel(average.delta)}</Text>
        </View>
        <Text style={styles.previous}>
          vs {previousMonthLabel} {formatCurrency(average.previous)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: 18,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
  },
  left: {
    flexShrink: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 16,
    color: colors.whiteSoft,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.micro,
  },
  value: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
  },
  valueWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  perDay: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.whiteSoft,
  },
  range: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.whiteMuted,
  },
  spacer: {
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.micro,
  },
  pill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: colors.whiteGhost,
  },
  delta: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.white,
  },
  previous: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.whiteSoft,
  },
});
