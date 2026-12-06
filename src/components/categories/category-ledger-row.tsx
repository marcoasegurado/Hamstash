import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { formatCurrencyCompact } from '@/lib/formatters';
import { colors, fonts } from '@/theme';
import type { Category } from '@/types/models';

import { CategoryGlyph } from './category-glyph';

type CategoryLedgerRowProps = {
  category: Category;
  /** 1-based line number, shown as "01" in the left margin. */
  index: number;
  /** This month's spending, or null while the figures load. */
  spent: number | null;
  onPress: (category: Category) => void;
};

function spendLabel(spent: number | null, limit: number | null): string {
  if (spent === null) return '—';

  const spentText = formatCurrencyCompact(spent);
  if (limit === null || !Number.isFinite(limit) || limit <= 0) return spentText;
  return `${spentText} / ${formatCurrencyCompact(limit)}`;
}

/** A ruled default-category line on the shelf index (Figma node 113:493). */
export function CategoryLedgerRow({
  category,
  index,
  spent,
  onPress,
}: CategoryLedgerRowProps) {
  // PostgREST can hand back `numeric` as a string, so normalise before showing.
  const limit = category.monthly_limit === null ? null : Number(category.monthly_limit);
  const spend = spendLabel(spent, limit);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Edit ${category.name} category, ${spend} spent`}
      onPress={() => onPress(category)}
      activeScale={0.99}
      activeOpacity={0.75}
      style={styles.row}>
      <Text style={styles.index} numberOfLines={1}>
        {String(index).padStart(2, '0')}
      </Text>

      <View style={styles.glyph}>
        <CategoryGlyph icon={category.icon} color={category.color} size={20} />
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {category.name}
      </Text>

      <Text
        style={styles.spend}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}>
        {spend}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  index: {
    width: 23,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.3,
    color: colors.inkMuted,
  },
  glyph: {
    width: 20,
    marginLeft: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    flex: 1,
    minWidth: 0,
    marginLeft: 11,
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
  spend: {
    flexShrink: 0,
    maxWidth: 120,
    marginLeft: 8,
    fontFamily: fonts.mono,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.15,
    textAlign: 'right',
    color: colors.moneyOut,
  },
});
