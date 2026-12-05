import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/categories/category-icon';
import { formatCurrency } from '@/lib/formatters';
import type { ReportCategory } from '@/lib/reports';
import { colors, fonts, radii, spacing } from '@/theme';

type TopCategoriesCardProps = {
  categories: ReportCategory[];
  totalSpent: number;
};

/** "Top 3 categories" ranked list (Figma node 46:242). */
export function TopCategoriesCard({ categories, totalSpent }: TopCategoriesCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Top 3 categories</Text>
        <View style={styles.spacer} />
        <Text style={styles.totalLabel}>of {formatCurrency(totalSpent)} spent</Text>
      </View>

      {categories.map((category, index) => (
        <View key={category.id} style={styles.category}>
          <View style={styles.row}>
            <View style={styles.rank}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>

            <CategoryIcon icon={category.icon} color={category.color} size="report" />

            <View style={styles.nameBlock}>
              <Text style={styles.name} numberOfLines={1}>
                {category.name}
              </Text>
              <Text style={styles.share}>{category.percent}% of spending</Text>
            </View>

            <View style={styles.spacer} />
            <Text style={styles.amount}>{formatCurrency(category.amount)}</Text>
          </View>

          <View style={styles.track}>
            <View
              style={[
                styles.bar,
                {
                  width: `${Math.max(category.share * 100, category.share > 0 ? 2 : 0)}%`,
                  backgroundColor: category.color,
                },
              ]}
            />
          </View>
        </View>
      ))}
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
  totalLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
  },
  category: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
  },
  rank: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  rankText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.primary,
  },
  nameBlock: {
    flexShrink: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  share: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.pill,
  },
  bar: {
    height: 6,
    borderRadius: 3,
  },
});
