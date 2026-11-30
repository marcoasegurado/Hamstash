import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radii, spacing } from '@/theme';
import type { Category } from '@/types/models';

import { CategoryIcon } from './category-icon';

type CategoryCardProps = {
  category: Category;
  width: number;
  onPress: (category: Category) => void;
};

/** Half-width card for the "Default categories" grid (Figma node 33:39). */
export function CategoryCard({ category, width, onPress }: CategoryCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${category.name} category`}
      onPress={() => onPress(category)}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}>
      <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} />
      <Text style={styles.name} numberOfLines={1}>
        {category.name}
      </Text>
    </Pressable>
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
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  name: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
});
