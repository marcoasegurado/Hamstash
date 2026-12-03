import { Calendar } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedAmount } from '@/components/ui/animated-amount';
import type { AllowanceSummary } from '@/lib/allowance';
import { formatCurrency } from '@/lib/formatters';
import { colors, DURATION, EASING, fonts, radii, shadows, spacing } from '@/theme';

type AllowanceCardProps = {
  summary: AllowanceSummary;
};

/** Allowance left, days-to-go pill and progress bar (Figma node 4:21). */
export function AllowanceCard({ summary }: AllowanceCardProps) {
  const isReducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const target = Math.min(Math.max(summary.progress, 0), 1);

  useEffect(() => {
    if (isReducedMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, { duration: DURATION.progress, easing: EASING.out });
  }, [target, isReducedMotion, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={styles.card}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Allowance left</Text>

        <View style={styles.daysPill}>
          <Calendar size={14} color={colors.primary} strokeWidth={2} />
          <Text style={styles.daysText} numberOfLines={1}>
            {summary.daysLabel}
          </Text>
        </View>
      </View>

      <AnimatedAmount value={summary.left} format={formatCurrency} style={styles.amount} />

      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>

      <View style={styles.captionRow}>
        <Text style={styles.caption}>Spent {formatCurrency(summary.spent)}</Text>
        <Text style={styles.captionMuted}>of {formatCurrency(summary.available)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg + 2,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  daysPill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.micro,
    paddingHorizontal: spacing.tight,
    paddingVertical: 5,
    backgroundColor: colors.pill,
    borderRadius: radii.pill,
  },
  daysText: {
    flexShrink: 1,
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.primary,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 46,
    color: colors.primaryDark,
  },
  track: {
    height: 12,
    overflow: 'hidden',
    backgroundColor: colors.pill,
    borderRadius: 6,
  },
  fill: {
    height: 12,
    backgroundColor: colors.primary,
    borderRadius: 6,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  captionMuted: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
  },
});
