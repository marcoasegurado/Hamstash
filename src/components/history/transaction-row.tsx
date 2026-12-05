import { ArrowDownLeft, Repeat2, Tag } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/categories/category-icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category, Transaction } from '@/types/models';

type TransactionRowProps = {
  transaction: Transaction;
  category: Category | null;
  onPress: () => void;
  /** Overrides the default category line (Home adds a relative date). */
  subtitle?: string;
};

/** One transaction card, used on Home and History (Figma node 31:35). */
export function TransactionRow({ transaction, category, onPress, subtitle }: TransactionRowProps) {
  const isIncome = transaction.type === 'income';
  const title =
    transaction.note?.trim() || category?.name || (isIncome ? 'Income' : 'Expense');
  const subtitleText = subtitle ?? category?.name ?? 'No category';
  const amount = `${isIncome ? '+' : '-'}${formatCurrency(transaction.amount)}`;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${amount}, ${subtitleText}`}
      accessibilityHint="Opens this transaction for editing"
      onPress={onPress}
      activeScale={0.98}
      style={styles.row}>
      {category ? (
        <CategoryIcon icon={category.icon} color={category.color ?? colors.textMuted} size="md" />
      ) : (
        <View
          style={[
            styles.fallbackIcon,
            { backgroundColor: isIncome ? colors.incomeTint : colors.expenseTint },
          ]}>
          {isIncome ? (
            <ArrowDownLeft size={22} color={colors.income} strokeWidth={2} />
          ) : (
            <Tag size={22} color={colors.expense} strokeWidth={2} />
          )}
        </View>
      )}

      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.subtitleRow}>
          {transaction.recurring_id ? (
            <Repeat2 size={12} color={colors.primary} strokeWidth={2.25} />
          ) : null}
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitleText}
          </Text>
        </View>
      </View>

      <Text style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}>
        {amount}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.lg - 2,
    paddingVertical: spacing.tight,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  fallbackIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
});
