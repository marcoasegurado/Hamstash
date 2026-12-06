import { Pencil, Trash2 } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { formatCurrencyCompact } from '@/lib/formatters';
import { colors, fonts } from '@/theme';
import type { Category } from '@/types/models';

import { CategoryGlyph } from './category-glyph';

type CustomCategoryRowProps = {
  category: Category;
  /** This month's spending, or null while the figures load. */
  spent: number | null;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
};

function metaLabel(spent: number | null, limit: number | null): string {
  if (spent === null) return 'CUSTOM';

  const spentText = formatCurrencyCompact(spent);
  if (limit !== null && Number.isFinite(limit) && limit > 0) {
    return `CUSTOM  ·  ${spentText} OF ${formatCurrencyCompact(limit)}`;
  }
  return `CUSTOM  ·  ${spentText} THIS MONTH`;
}

/** A "your own labels" line with edit and delete controls (node 113:446). */
export function CustomCategoryRow({
  category,
  spent,
  onEdit,
  onDelete,
}: CustomCategoryRowProps) {
  // PostgREST can hand back `numeric` as a string, so normalise before showing.
  const limit = category.monthly_limit === null ? null : Number(category.monthly_limit);

  return (
    <View style={styles.row}>
      <View style={styles.glyph}>
        <CategoryGlyph icon={category.icon} color={category.color} size={24} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {metaLabel(spent, limit)}
        </Text>
      </View>

      <View style={styles.actions}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Edit ${category.name}`}
          hitSlop={6}
          onPress={() => onEdit(category)}
          activeScale={0.94}
          activeOpacity={0.7}
          style={styles.control}>
          <Pencil size={18} color={colors.glyphEdit} strokeWidth={2} />
        </PressableScale>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Delete ${category.name}`}
          hitSlop={6}
          onPress={() => onDelete(category)}
          activeScale={0.94}
          activeOpacity={0.7}
          style={styles.control}>
          <Trash2 size={18} color={colors.glyphDelete} strokeWidth={2} />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 51,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  glyph: {
    width: 24,
    marginLeft: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
    marginLeft: 11,
    gap: 2,
  },
  name: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.monoRegular,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.1,
    color: colors.inkMuted,
  },
  actions: {
    flexDirection: 'row',
    flexShrink: 0,
    gap: 8,
    marginLeft: 10,
  },
  control: {
    width: 34,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.ledgerRule,
  },
});
