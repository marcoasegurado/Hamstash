import { Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { accentForColor } from '@/lib/category-colors';
import { iconForCategory } from '@/lib/category-icons';
import { colors, fonts, radii, shadows, spacing } from '@/theme';
import type { Category } from '@/types/models';

type CategoryChipProps = {
  category: Category;
  isSelected: boolean;
  onPress: (category: Category) => void;
};

export function CategoryChip({ category, isSelected, onPress }: CategoryChipProps) {
  const Icon = iconForCategory(category.icon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={category.name}
      accessibilityState={{ selected: isSelected }}
      onPress={() => onPress(category)}
      style={({ pressed }) => [
        styles.chip,
        isSelected ? styles.selected : styles.idle,
        pressed && styles.pressed,
      ]}>
      <Icon
        size={16}
        color={isSelected ? colors.white : accentForColor(category.color ?? colors.textMuted)}
        strokeWidth={2}
      />
      <Text style={[styles.label, isSelected ? styles.labelSelected : styles.labelIdle]} numberOfLines={1}>
        {category.name}
      </Text>
    </Pressable>
  );
}

export function NewCategoryChip({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="New category"
      onPress={onPress}
      style={({ pressed }) => [styles.chip, styles.new, pressed && styles.pressed]}>
      <Plus size={16} color={colors.primary} strokeWidth={2.5} />
      <Text style={[styles.label, styles.newLabel]}>New</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.micro,
    maxWidth: '100%',
    paddingLeft: spacing.md,
    paddingRight: spacing.lg - 2,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  idle: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    ...shadows.segment,
  },
  new: {
    backgroundColor: colors.white,
    borderColor: colors.primaryLighter,
    borderStyle: 'dashed',
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  labelIdle: {
    color: colors.primaryDark,
  },
  labelSelected: {
    color: colors.white,
  },
  newLabel: {
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});
