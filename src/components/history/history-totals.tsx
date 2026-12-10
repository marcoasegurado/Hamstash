import { StyleSheet, Text, View } from 'react-native';

import { AnimatedValue } from '@/components/ui/animated-value';
import { formatCurrency, formatCurrencyCompact } from '@/lib/formatters';
import { roundMoney } from '@/lib/allowance';
import { colors, fonts } from '@/theme';

type HistoryTotalsProps = {
  /** Income for the filtered month, as a positive number. */
  income: number;
  /** Expenses for the filtered month, as a positive number. */
  expenses: number;
};

function signedCompact(amount: number, sign: '+' | '−'): string {
  return amount > 0 ? `${sign}${formatCurrencyCompact(amount)}` : formatCurrencyCompact(0);
}

/** "NET MOVEMENT" block at the bottom of the History paper header (110:362). */
export function HistoryTotals({ income, expenses }: HistoryTotalsProps) {
  const net = roundMoney(income - expenses);
  const amountBody = formatCurrency(Math.abs(net)).replace(/[^\d.,]/g, '');
  const sign = net > 0 ? '+' : net < 0 ? '−' : '';

  return (
    <View style={styles.row}>
      <View style={styles.net}>
        <Text style={styles.label}>NET MOVEMENT</Text>
        <AnimatedValue
          value={`${sign}${amountBody}`}
          containerStyle={styles.amountRow}
          style={styles.amountLayer}>
          {(key) => {
            const isNegative = key.startsWith('−');
            const body = isNegative || key.startsWith('+') ? key.slice(1) : key;
            const [whole = '0', cents = '00'] = body.split('.');

            return (
              <>
                <Text
                  style={[styles.amount, isNegative && styles.moneyOut]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.45}>
                  {`${isNegative ? '−' : key.startsWith('+') ? '+' : ''}₱${whole}`}
                </Text>
                <Text style={[styles.cents, isNegative && styles.moneyOut]}>.{cents}</Text>
              </>
            );
          }}
        </AnimatedValue>
      </View>

      <View style={styles.separator} />

      <View style={styles.side}>
        <View style={styles.sideRow}>
          <Text style={styles.sideLabel}>IN</Text>
          <AnimatedValue value={signedCompact(income, '+')} style={styles.sideAmountWrap}>
            {(label) => (
              <Text
                style={styles.sideAmount}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}>
                {label}
              </Text>
            )}
          </AnimatedValue>
        </View>
        <View style={styles.sideRow}>
          <Text style={styles.sideLabel}>OUT</Text>
          <AnimatedValue value={signedCompact(expenses, '−')} style={styles.sideAmountWrap}>
            {(label) => (
              <Text
                style={[styles.sideAmount, styles.moneyOut]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}>
                {label}
              </Text>
            )}
          </AnimatedValue>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 18,
    paddingBottom: 20,
  },
  net: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1,
    color: colors.inkMuted,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
    minWidth: 0,
  },
  amountLayer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    minWidth: 0,
  },
  sideAmountWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  amount: {
    flexShrink: 1,
    minWidth: 0,
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.1,
    color: colors.ink,
  },
  cents: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: colors.ink,
  },
  separator: {
    width: 1,
    height: 61,
    backgroundColor: colors.ink,
    marginLeft: 14,
    marginRight: 14,
  },
  side: {
    width: 109,
    gap: 12,
  },
  sideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  sideLabel: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 0.8,
    color: colors.inkMuted,
  },
  sideAmount: {
    flexShrink: 1,
    minWidth: 0,
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    textAlign: 'right',
    color: colors.ink,
  },
  moneyOut: {
    color: colors.moneyOut,
  },
});
