import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/categories/category-icon';
import { CategoryLimit } from '@/components/categories/category-limit';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category } from '@/types/models';

type CategoryCardProps = {
  category: Category;
  width: number;
  /** This month's spending in the category, for the limit bar. */
  spent: number | null;
  onPress: (category: Category) => void;
};

/** Half-width card for the "Default categories" grid (Figma node 33:39). */
export function CategoryCard({ category, width, spent, onPress }: CategoryCardProps) {
  // PostgREST can hand back `numeric` as a string, so normalise before showing.
  const limit = category.monthly_limit === null ? null : Number(category.monthly_limit);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Edit ${category.name} category`}
      onPress={() => onPress(category)}
      activeScale={0.97}
      style={[styles.card, { width }]}>
      <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} />

      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>

        {limit !== null && Number.isFinite(limit) && limit > 0 ? (
          <CategoryLimit limit={limit} spent={spent} compact />
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
});
