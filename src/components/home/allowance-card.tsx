import { AlertTriangle, Calendar } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedAmount } from '@/components/ui/animated-amount';
import {
  getAllowanceWarningLevel,
  type AllowanceSummary,
  type AllowanceWarningLevel,
} from '@/lib/allowance';
import { formatCurrency } from '@/lib/formatters';
import { colors, DURATION, EASING, fonts, radii, shadows, spacing } from '@/theme';

type AllowanceCardProps = {
  summary: AllowanceSummary;
};

/** Warning text shown under the progress bar (AGENTS.md section 6). */
function warningText(level: AllowanceWarningLevel, summary: AllowanceSummary): string | null {
  switch (level) {
    case 'low':
      return `Running low — ${formatCurrency(summary.left)} left for this allowance.`;
    case 'critical':
      return `Almost out — only ${formatCurrency(summary.left)} left.`;
    case 'overspent':
      return `You are over by ${formatCurrency(Math.abs(summary.left))}.`;
    default:
      return null;
  }
}

/** Available balance, days-to-go pill and progress bar (Figma node 4:21). */
export function AllowanceCard({ summary }: AllowanceCardProps) {
  const isReducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const target = Math.min(Math.max(summary.progress, 0), 1);

  const warningLevel = getAllowanceWarningLevel(summary);
  const warning = warningText(warningLevel, summary);
  const isCritical = warningLevel === 'critical' || warningLevel === 'overspent';

  useEffect(() => {
    if (isReducedMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, { duration: DURATION.progress, easing: EASING.out });
  }, [target, isReducedMotion, progress]);

  // scaleX instead of width so the fill stays on the UI thread (ANIMATIONS.md §4).
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));

  return (
    <View style={styles.card}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Available</Text>

        <View style={styles.daysPill}>
          <Calendar size={14} color={colors.primary} strokeWidth={2} />
          <Text style={styles.daysText} numberOfLines={1}>
            {summary.daysLabel}
          </Text>
        </View>
      </View>

      <AnimatedAmount value={summary.left} format={formatCurrency} style={styles.amount} />

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            warningLevel === 'low' && styles.fillLow,
            isCritical && styles.fillCritical,
            fillStyle,
          ]}
        />
      </View>

      <View style={styles.captionRow}>
        <Text style={styles.caption}>Spent {formatCurrency(summary.spent)}</Text>
        <Text style={styles.captionMuted}>of {formatCurrency(summary.available)}</Text>
      </View>

      {warning ? (
        <View style={[styles.warning, isCritical ? styles.warningCritical : styles.warningLow]}>
          <AlertTriangle
            size={15}
            color={isCritical ? colors.expense : colors.coinText}
            strokeWidth={2.25}
          />
          <Text
            style={[styles.warningText, isCritical ? styles.warningTextCritical : styles.warningTextLow]}
            accessibilityLiveRegion="polite">
            {warning}
          </Text>
        </View>
      ) : null}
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
    width: '100%',
    height: 12,
    backgroundColor: colors.primary,
    // No radius here: scaleX would squash it into an ellipse and leave gaps
    // inside the track's rounded ends. The track's clip shapes both ends.
    transformOrigin: '0% 50%',
  },
  fillLow: {
    backgroundColor: colors.coin,
  },
  fillCritical: {
    backgroundColor: colors.expense,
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
  warning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.tight - 2,
    borderRadius: radii.md,
  },
  warningLow: {
    backgroundColor: colors.coinTint,
  },
  warningCritical: {
    backgroundColor: colors.expenseTint,
  },
  warningText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  warningTextLow: {
    color: colors.coinText,
  },
  warningTextCritical: {
    color: colors.expense,
  },
});
