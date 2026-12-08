import { Plus } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { glyphColorForCategory } from '@/lib/category-glyph';
import { iconForCategory } from '@/lib/category-icons';
import { colors, fonts } from '@/theme';
import type { Category } from '@/types/models';

type CategoryChipProps = {
  category: Category;
  isSelected: boolean;
  onPress: (category: Category) => void;
};

/** One 76 × 31 slot in the entry-category grid (Figma node 116:496). */
export function CategoryChip({ category, isSelected, onPress }: CategoryChipProps) {
  const Icon = iconForCategory(category.icon);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={category.name}
      accessibilityState={{ selected: isSelected }}
      onPress={() => onPress(category)}
      activeScale={0.96}
      activeOpacity={0.75}
      style={[styles.chip, isSelected && styles.selected]}>
      <Icon
        size={16}
        color={glyphColorForCategory(category.color)}
        strokeWidth={2}
      />
      <Text style={styles.label} numberOfLines={1}>
        {category.name.toUpperCase()}
      </Text>
    </PressableScale>
  );
}

export function NewCategoryChip({ onPress }: { onPress: () => void }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="New category"
      onPress={onPress}
      activeScale={0.96}
      activeOpacity={0.75}
      style={[styles.chip, styles.new]}>
      <Plus size={16} color={colors.inkMuted} strokeWidth={2} />
      <Text style={[styles.label, styles.newLabel]} numberOfLines={1}>
        NEW
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    width: '23.75%',
    height: 31,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  selected: {
    backgroundColor: colors.sage,
  },
  new: {
    borderWidth: 1,
    borderColor: colors.ledgerRule,
    borderStyle: 'dashed',
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 7.2,
    lineHeight: 10,
    letterSpacing: 0.15,
    color: colors.ink,
  },
  newLabel: {
    color: colors.inkMuted,
  },
});
