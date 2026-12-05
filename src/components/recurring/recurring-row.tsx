import { Repeat2 } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/categories/category-icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { ToggleSwitch } from '@/components/ui/toggle-switch';
import { formatMonthDay, parseDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category, RecurringTransaction } from '@/types/models';

type RecurringRowProps = {
  item: RecurringTransaction;
  category: Category | null;
  onPress: () => void;
  onToggle: (active: boolean) => void;
  /** Disables the switch while another change is saving. */
  isSaving?: boolean;
};

function titleFor(item: RecurringTransaction, category: Category | null): string {
  return item.note?.trim() || category?.name || (item.type === 'income' ? 'Income' : 'Expense');
}

/** One schedule card on the Recurring screen (Figma node 72:431). */
export function RecurringRow({
  item,
  category,
  onPress,
  onToggle,
  isSaving,
}: RecurringRowProps) {
  const isIncome = item.type === 'income';
  const title = titleFor(item, category);
  const amount = `${isIncome ? '+' : '-'}${formatCurrency(Number(item.amount))}`;
  const frequency = item.frequency === 'weekly' ? 'Weekly' : 'Monthly';
  const meta = item.active
    ? `${frequency} · Next ${formatMonthDay(parseDateOnly(item.next_run_date))}`
    : `${frequency} · Paused`;

  return (
    <View style={[styles.row, !item.active && styles.paused]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${amount}, ${meta}`}
        accessibilityHint="Opens this recurring transaction for editing"
        onPress={onPress}
        activeScale={0.98}
        style={styles.main}>
        {category ? (
          <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} size="md" />
        ) : (
          <View style={styles.fallbackIcon}>
            <Repeat2 size={22} color={colors.primary} strokeWidth={2} />
          </View>
        )}

        <View style={styles.texts}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.metaRow}>
            <Repeat2 size={12} color={colors.primary} strokeWidth={2.25} />
            <Text style={styles.meta} numberOfLines={1}>
              {meta}
            </Text>
          </View>
        </View>
      </PressableScale>

      <View style={styles.right}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
          hitSlop={4}
          onPress={onPress}
          activeScale={0.96}>
          <Text style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}>
            {amount}
          </Text>
        </PressableScale>

        <ToggleSwitch
          value={item.active}
          onValueChange={onToggle}
          disabled={isSaving}
          accessibilityLabel={item.active ? `Pause ${title}` : `Resume ${title}`}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  paused: {
    opacity: 0.55,
  },
  fallbackIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.micro,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
});
