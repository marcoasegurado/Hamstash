import { Repeat2 } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PendingStamp } from '@/components/larder/pending-stamp';
import { PressableScale } from '@/components/ui/pressable-scale';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts } from '@/theme';
import type { Category, DisplayTransaction } from '@/types/models';

type LedgerEntryRowProps = {
  transaction: DisplayTransaction;
  category: Category | null;
  /** 1-based position in the visible ledger; shown as "01", "02", … */
  entry: number;
  /** Small uppercase line under the title, e.g. "FOOD". */
  meta: string;
  onPress: () => void;
};

/** One numbered line in the History ledger (Figma node 110:429). */
export function LedgerEntryRow({
  transaction,
  category,
  entry,
  meta,
  onPress,
}: LedgerEntryRowProps) {
  const isIncome = transaction.type === 'income';
  const title =
    transaction.note?.trim() || category?.name || (isIncome ? 'Income' : 'Expense');
  const amount = `${isIncome ? '+' : '−'}${formatCurrency(transaction.amount)}`;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Entry ${entry}, ${title}, ${amount}, ${meta}${
        transaction.pending ? ', waiting to sync' : ''
      }`}
      accessibilityHint="Opens this transaction for editing"
      onPress={onPress}
      activeScale={0.99}
      activeOpacity={0.7}
      style={styles.row}>
      <Text style={styles.entry}>{String(entry).padStart(2, '0')}</Text>

      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {transaction.recurring_id ? (
            <Repeat2 size={11} color={colors.inkMuted} strokeWidth={2} />
          ) : null}
          {transaction.pending ? <PendingStamp /> : null}
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </View>

      <Text
        style={[styles.amount, isIncome ? styles.income : styles.expense]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}>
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
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  entry: {
    width: 22,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 0.4,
    color: colors.inkMuted,
  },
  texts: {
    flex: 1,
    minWidth: 0,
    gap: 3,
    marginLeft: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.monoRegular,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.15,
    textTransform: 'uppercase',
    color: colors.inkMuted,
  },
  amount: {
    flexShrink: 0,
    maxWidth: '45%',
    marginLeft: 8,
    fontFamily: fonts.mono,
    fontSize: 10.5,
    lineHeight: 14,
    textAlign: 'right',
  },
  income: {
    color: colors.ink,
  },
  expense: {
    color: colors.moneyOut,
  },
});
