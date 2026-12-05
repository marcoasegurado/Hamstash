import { StyleSheet, Text, View } from 'react-native';

import { DonutChart } from '@/components/reports/donut-chart';
import { formatCurrency } from '@/lib/formatters';
import type { ReportCategory } from '@/lib/reports';
import { colors, fonts, radii, spacing } from '@/theme';

type SpendingByCategoryCardProps = {
  categories: ReportCategory[];
  total: number;
};

/** "Spending by category" donut and legend (Figma node 46:136). */
export function SpendingByCategoryCard({ categories, total }: SpendingByCategoryCardProps) {
  const countLabel =
    categories.length === 1 ? '1 category' : `${categories.length} categories`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Spending by category</Text>
        <View style={styles.spacer} />
        <Text style={styles.count}>{countLabel}</Text>
      </View>

      <DonutChart segments={categories} total={total} />

      <View style={styles.legend}>
        {categories.map((category) => (
          <View key={category.id} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: category.color }]} />
            <Text style={styles.name} numberOfLines={1}>
              {category.name}
            </Text>
            <View style={styles.spacer} />
            <Text style={styles.amount}>{formatCurrency(category.amount)}</Text>
            <Text style={styles.percent}>{category.percent}%</Text>
          </View>
        ))}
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
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  spacer: {
    flex: 1,
  },
  count: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
  },
  legend: {
    gap: spacing.tight,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 16,
    color: colors.text,
  },
  amount: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text,
  },
  percent: {
    width: 36,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    textAlign: 'right',
  },
});
