import { Repeat2 } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PendingStamp } from '@/components/larder/pending-stamp';
import { PressableScale } from '@/components/ui/pressable-scale';
import { iconForCategory } from '@/lib/category-icons';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts } from '@/theme';
import type { Category, DisplayTransaction } from '@/types/models';

type LedgerTransactionRowProps = {
  transaction: DisplayTransaction;
  category: Category | null;
  /** e.g. "Food · Today" — History may pass a different second half. */
  subtitle: string;
  onPress: () => void;
};

/** A ruled ledger line: bare category glyph, name, meta and amount. */
export function LedgerTransactionRow({
  transaction,
  category,
  subtitle,
  onPress,
}: LedgerTransactionRowProps) {
  const isIncome = transaction.type === 'income';
  const title =
    transaction.note?.trim() || category?.name || (isIncome ? 'Income' : 'Expense');
  const amount = `${isIncome ? '+' : '−'}${formatCurrency(transaction.amount)}`;
  const Icon = iconForCategory(category?.icon ?? null);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${amount}, ${subtitle}`}
      accessibilityHint="Opens this transaction for editing"
      onPress={onPress}
      activeScale={0.98}
      style={styles.row}>
      <View style={styles.icon}>
        <Icon size={18} color={colors.ink} strokeWidth={1.8} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta} numberOfLines={1}>
            {subtitle}
          </Text>
          {transaction.recurring_id ? (
            <Repeat2 size={11} color={colors.inkMuted} strokeWidth={2} />
          ) : null}
          {transaction.pending ? <PendingStamp /> : null}
        </View>
      </View>

      <Text style={[styles.amount, isIncome ? styles.income : styles.expense]}>
        {amount}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  icon: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meta: {
    fontFamily: fonts.monoRegular,
    fontSize: 10,
    lineHeight: 13,
    color: colors.inkMuted,
    flexShrink: 1,
  },
  amount: {
    fontFamily: fonts.mono,
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'right',
  },
  income: {
    color: colors.ink,
  },
  expense: {
    color: colors.moneyOut,
  },
});
