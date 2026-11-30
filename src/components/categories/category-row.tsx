import { Pencil, Trash } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '@/theme';
import type { Category } from '@/types/models';

import { CategoryIcon } from './category-icon';

type CategoryRowProps = {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
};

/** Full-width row for a custom category (Figma node 33:117). */
export function CategoryRow({ category, onEdit, onDelete }: CategoryRowProps) {
  return (
    <View style={styles.row}>
      <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} size="md" />

      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.subtitle}>Custom</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${category.name}`}
        hitSlop={6}
        onPress={() => onEdit(category)}
        style={({ pressed }) => [styles.action, styles.edit, pressed && styles.pressed]}>
        <Pencil size={16} color={colors.primary} strokeWidth={2} />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${category.name}`}
        hitSlop={6}
        onPress={() => onDelete(category)}
        style={({ pressed }) => [styles.action, styles.remove, pressed && styles.pressed]}>
        <Trash size={16} color={colors.expense} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.tight,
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
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  action: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
  },
  edit: {
    backgroundColor: colors.pill,
  },
  remove: {
    backgroundColor: colors.expenseTint,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.94 }],
  },
});
