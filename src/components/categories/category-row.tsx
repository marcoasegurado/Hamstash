import { Pencil, Trash } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category } from '@/types/models';

import { CategoryIcon } from './category-icon';
import { CategoryLimit } from './category-limit';

type CategoryRowProps = {
  category: Category;
  /** This month's spending in the category, for the limit bar. */
  spent: number | null;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
};

/** Full-width row for a custom category (Figma node 33:117). */
export function CategoryRow({ category, spent, onEdit, onDelete }: CategoryRowProps) {
  // PostgREST can hand back `numeric` as a string, so normalise before showing.
  const limit = category.monthly_limit === null ? null : Number(category.monthly_limit);

  return (
    <View style={styles.row}>
      <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} size="md" />

      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.subtitle}>Custom</Text>

        {limit !== null && Number.isFinite(limit) && limit > 0 ? (
          <CategoryLimit limit={limit} spent={spent} />
        ) : null}
      </View>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Edit ${category.name}`}
        hitSlop={6}
        onPress={() => onEdit(category)}
        activeScale={0.94}
        style={[styles.action, styles.edit]}>
        <Pencil size={16} color={colors.primary} strokeWidth={2} />
      </PressableScale>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Delete ${category.name}`}
        hitSlop={6}
        onPress={() => onDelete(category)}
        activeScale={0.94}
        style={[styles.action, styles.remove]}>
        <Trash size={16} color={colors.expense} strokeWidth={2} />
      </PressableScale>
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
});
