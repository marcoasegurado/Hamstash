import { StyleSheet, Text, View } from 'react-native';

import { roundMoney } from '@/lib/allowance';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, spacing } from '@/theme';

type CategoryLimitProps = {
  /** The category's `monthly_limit`. */
  limit: number;
  /** This month's spending, or null while it is still unknown. */
  spent: number | null;
  /** Tighter text for the half-width category cards. */
  compact?: boolean;
};

/**
 * "What is left of the monthly limit" plus a slim progress bar (PLAN.md step
 * 20). No Figma node exists for the limit, so it reuses the app's typography.
 */
export function CategoryLimit({ limit, spent, compact = false }: CategoryLimitProps) {
  if (spent === null) {
    return (
      <Text style={[styles.text, styles.muted, compact && styles.textCompact]} numberOfLines={1}>
        Limit {formatCurrency(limit)}
      </Text>
    );
  }

  const remaining = roundMoney(limit - spent);
  const ratio = Math.min(Math.max(spent / limit, 0), 1);
  const isOver = remaining < 0;
  const isLow = !isOver && ratio >= 0.8;

  return (
    <View style={styles.wrap}>
      <Text
        style={[
          styles.text,
          compact && styles.textCompact,
          isOver ? styles.over : isLow ? styles.low : styles.muted,
        ]}
        numberOfLines={1}>
        {isOver
          ? `${formatCurrency(Math.abs(remaining))} over`
          : `${formatCurrency(remaining)} left`}
      </Text>

      <View style={[styles.track, compact && styles.trackCompact]}>
        <View
          style={[
            styles.fill,
            isOver ? styles.fillOver : isLow ? styles.fillLow : null,
            { width: `${ratio * 100}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 3,
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
  },
  textCompact: {
    fontSize: 10,
    lineHeight: 14,
  },
  muted: {
    color: colors.textMuted,
  },
  low: {
    color: colors.coinText,
  },
  over: {
    color: colors.expense,
  },
  track: {
    height: 4,
    overflow: 'hidden',
    backgroundColor: colors.pill,
    borderRadius: 2,
  },
  trackCompact: {
    height: 3,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  fillLow: {
    backgroundColor: colors.coin,
  },
  fillOver: {
    backgroundColor: colors.expense,
  },
});
