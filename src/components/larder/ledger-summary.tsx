import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedValue } from '@/components/ui/animated-value';
import { formatCurrencyCompact } from '@/lib/formatters';
import { colors, fonts } from '@/theme';

type LedgerSummaryProps = {
  income: number;
  expenses: number;
};

/** The Income / Expenses pair under the perforation (Figma nodes 105:500–508). */
export function LedgerSummary({ income, expenses }: LedgerSummaryProps) {
  return (
    <View style={styles.row}>
      <View style={styles.column}>
        <View style={styles.labelRow}>
          <ArrowDownLeft size={12} color={colors.ink} strokeWidth={1.8} />
          <Text style={styles.label}>INCOME</Text>
        </View>
        <AnimatedValue value={formatCurrencyCompact(income)} containerStyle={styles.amountWrap}>
          {(label) => (
            <Text
              style={styles.amount}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.65}>
              {label}
            </Text>
          )}
        </AnimatedValue>
      </View>

      <View style={styles.divider} />

      <View style={styles.column}>
        <View style={styles.labelRow}>
          <ArrowUpRight size={12} color={colors.moneyOut} strokeWidth={1.8} />
          <Text style={styles.label}>EXPENSES</Text>
        </View>
        <AnimatedValue value={formatCurrencyCompact(expenses)} containerStyle={styles.amountWrap}>
          {(label) => (
            <Text
              style={[styles.amount, styles.expense]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.65}>
              {label}
            </Text>
          )}
        </AnimatedValue>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    columnGap: 16,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  column: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  divider: {
    width: 1.2,
    minHeight: 56,
    backgroundColor: colors.ink,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.08,
    color: colors.ink,
  },
  amount: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.64,
    color: colors.ink,
  },
  amountWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  expense: {
    color: colors.moneyOut,
  },
});
