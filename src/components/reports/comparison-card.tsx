import { StyleSheet, Text, View } from 'react-native';

import { AnimatedValue } from '@/components/ui/animated-value';
import { formatCurrency } from '@/lib/formatters';
import type { ReportComparison } from '@/lib/reports';
import { colors, fonts, radii, spacing } from '@/theme';

type ComparisonCardProps = {
  comparisons: ReportComparison[];
  monthLabel: string;
  previousMonthLabel: string;
};

function signed(value: number): string {
  if (value === 0) return formatCurrency(0);
  return `${value > 0 ? '+' : '-'}${formatCurrency(Math.abs(value))}`;
}

function deltaLabel(value: number): string {
  if (value === 0) return `— ${formatCurrency(0)}`;
  return `${value > 0 ? '↑' : '↓'} ${formatCurrency(Math.abs(value))}`;
}

/** "This month vs last month" card (Figma node 46:189). */
export function ComparisonCard({
  comparisons,
  monthLabel,
  previousMonthLabel,
}: ComparisonCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>This month vs last month</Text>
        <View style={styles.spacer} />
        <View style={styles.rangePill}>
          <Text style={styles.rangeText}>
            {monthLabel} vs {previousMonthLabel}
          </Text>
        </View>
      </View>

      {comparisons.map((comparison, index) => (
        <View key={comparison.key} style={styles.comparison}>
          {index > 0 ? <View style={styles.divider} /> : null}

          <View style={styles.comparisonBody}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{comparison.label}</Text>
              <View style={styles.spacer} />
              <View
                style={[
                  styles.deltaPill,
                  comparison.delta === 0
                    ? styles.deltaNeutral
                    : comparison.isImprovement
                      ? styles.deltaGood
                      : styles.deltaBad,
                ]}>
                <Text
                  style={[
                    styles.deltaText,
                    comparison.delta === 0
                      ? styles.deltaTextNeutral
                      : comparison.isImprovement
                        ? styles.deltaTextGood
                        : styles.deltaTextBad,
                  ]}>
                  {deltaLabel(comparison.delta)}
                </Text>
              </View>
            </View>

            <View style={styles.valueRow}>
              <AnimatedValue
                value={
                  comparison.key === 'difference'
                    ? signed(comparison.current)
                    : formatCurrency(comparison.current)
                }
                style={styles.valueWrap}>
                {(label) => (
                  <Text
                    style={[
                      styles.value,
                      comparison.key === 'difference'
                        ? comparison.current >= 0
                          ? styles.valueGood
                          : styles.valueBad
                        : null,
                    ]}>
                    {label}
                  </Text>
                )}
              </AnimatedValue>
              <View style={styles.spacer} />
              <Text style={styles.previous}>
                {previousMonthLabel}{' '}
                {comparison.key === 'difference'
                  ? signed(comparison.previous)
                  : formatCurrency(comparison.previous)}
              </Text>
            </View>

            <View style={styles.bars}>
              <View
                style={[
                  styles.bar,
                  styles.barCurrent,
                  { width: `${Math.max(comparison.currentRatio * 100, comparison.currentRatio > 0 ? 2 : 0)}%` },
                ]}
              />
              <View
                style={[
                  styles.bar,
                  styles.barPrevious,
                  { width: `${Math.max(comparison.previousRatio * 100, comparison.previousRatio > 0 ? 2 : 0)}%` },
                ]}
              />
            </View>
          </View>
        </View>
      ))}

      <View style={styles.key}>
        <View style={[styles.keyDot, styles.barCurrent]} />
        <Text style={styles.keyLabel}>This month</Text>
        <View style={styles.keyGap} />
        <View style={[styles.keyDot, styles.barPrevious]} />
        <Text style={styles.keyLabel}>Last month</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg - 2,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.pill,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  spacer: {
    flex: 1,
  },
  rangePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    backgroundColor: colors.pill,
    borderRadius: 10,
  },
  rangeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 15,
    color: colors.primary,
  },
  comparison: {
    gap: spacing.lg - 2,
  },
  comparisonBody: {
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.pill,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 16,
    color: colors.textMuted,
  },
  deltaPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 10,
  },
  deltaGood: {
    backgroundColor: colors.incomeTint,
  },
  deltaBad: {
    backgroundColor: colors.expenseTint,
  },
  deltaNeutral: {
    backgroundColor: colors.pill,
  },
  deltaText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  deltaTextGood: {
    color: colors.income,
  },
  deltaTextBad: {
    color: colors.expense,
  },
  deltaTextNeutral: {
    color: colors.textMuted,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  value: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.text,
  },
  valueWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  valueGood: {
    color: colors.income,
  },
  valueBad: {
    color: colors.expense,
  },
  previous: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  bars: {
    gap: spacing.xs,
  },
  bar: {
    height: 6,
    borderRadius: 3,
  },
  barCurrent: {
    backgroundColor: colors.primary,
  },
  barPrevious: {
    backgroundColor: colors.primaryPale,
  },
  key: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.micro,
  },
  keyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  keyGap: {
    width: spacing.sm,
  },
  keyLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
});
