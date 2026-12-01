import { StyleSheet, Text } from 'react-native';

import { CategoryIcon } from '@/components/categories/category-icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category } from '@/types/models';

type CategoryCardProps = {
  category: Category;
  width: number;
  onPress: (category: Category) => void;
};

/** Half-width card for the "Default categories" grid (Figma node 33:39). */
export function CategoryCard({ category, width, onPress }: CategoryCardProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Edit ${category.name} category`}
      onPress={() => onPress(category)}
      activeScale={0.97}
      style={[styles.card, { width }]}>
      <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} />
      <Text style={styles.name} numberOfLines={1}>
        {category.name}
      </Text>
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
  name: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
});
