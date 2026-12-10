import { Pencil } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { AnimatedValue } from '@/components/ui/animated-value';
import { Skeleton } from '@/components/ui/skeleton';
import { colors, fonts } from '@/theme';

type SettingsAllowancePanelProps = {
  /** e.g. "₱2,000.00", or "Not set yet". */
  amountLabel: string;
  /** e.g. "DEC 08, 2026", or "Not set yet". */
  nextDateLabel: string;
  isLoading: boolean;
  onPress: () => void;
};

/** The two allowance columns with their edit pencils (Figma node 118:488–496). */
export function SettingsAllowancePanel({
  amountLabel,
  nextDateLabel,
  isLoading,
  onPress,
}: SettingsAllowancePanelProps) {
  return (
    <View>
      <View style={styles.columns}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Edit the allowance amount"
          onPress={onPress}
          activeScale={0.98}
          activeOpacity={0.7}
          style={styles.column}>
          <Text style={styles.label}>PER CYCLE</Text>
          {isLoading ? (
            <Skeleton width={118} height={22} radius={4} color={colors.inkWash} style={styles.loadingAmount} />
          ) : (
            <View style={styles.valueRow}>
              <AnimatedValue value={amountLabel} style={styles.amountWrap}>
                {(label) => (
                  <Text
                    style={styles.amount}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}>
                    {label}
                  </Text>
                )}
              </AnimatedValue>
              <Pencil size={14} color={colors.inkMuted} strokeWidth={2} />
            </View>
          )}
        </PressableScale>

        <View style={styles.divider} />

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Edit the next allowance date"
          onPress={onPress}
          activeScale={0.98}
          activeOpacity={0.7}
          style={[styles.column, styles.rightColumn]}>
          <Text style={styles.label}>NEXT TOP-UP</Text>
          {isLoading ? (
            <Skeleton width={92} height={14} radius={4} color={colors.inkWash} style={styles.loadingDate} />
          ) : (
            <View style={styles.valueRow}>
              <Text style={styles.date} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {nextDateLabel}
              </Text>
              <Pencil size={14} color={colors.inkMuted} strokeWidth={2} />
            </View>
          )}
        </PressableScale>
      </View>

      <View style={styles.baseline} />
    </View>
  );
}

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 71,
  },
  column: {
    flex: 1,
    minWidth: 0,
    paddingTop: 3,
    paddingRight: 10,
  },
  rightColumn: {
    marginLeft: 17,
    paddingRight: 0,
  },
  divider: {
    width: 1,
    marginVertical: 4,
    backgroundColor: colors.ledgerRule,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.55,
    color: colors.inkMuted,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 5,
  },
  amount: {
    flexShrink: 1,
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  amountWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  date: {
    flexShrink: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  loadingAmount: {
    marginTop: 9,
  },
  loadingDate: {
    marginTop: 13,
  },
  baseline: {
    height: 1,
    marginTop: 14,
    backgroundColor: colors.ink,
  },
});
