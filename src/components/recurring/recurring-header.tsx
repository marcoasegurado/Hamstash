import { ChevronLeft, Sparkle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { Coin } from '@/components/ui/coin';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

type RecurringHeaderProps = {
  onBack: () => void;
};

/** Purple Recurring header with the back button (Figma node 72:158). */
export function RecurringHeader({ onBack }: RecurringHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { height: insets.top + 136 }]}>
      <View style={styles.wave} pointerEvents="none">
        <PurpleWave />
      </View>

      <View style={styles.decorations} pointerEvents="none">
        <Coin size={26} top={10} left={24} />
        <Coin size={28} top={54} left={212} />
        <Coin size={26} top={106} left={298} />

        <Sparkle size={14} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
      </View>

      <View style={[styles.titleRow, { top: insets.top + 24 }]}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Back to Settings"
          hitSlop={6}
          onPress={onBack}
          activeScale={0.94}
          style={styles.backButton}>
          <ChevronLeft size={18} color={colors.white} strokeWidth={2.25} />
        </PressableScale>

        <Text style={styles.title} numberOfLines={1}>
          Recurring
        </Text>
      </View>

      <Text style={[styles.subtitle, { top: insets.top + 74 }]}>
        Your repeating transactions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  wave: {
    position: 'absolute',
    top: 0,
    left: -30,
    right: -30,
    height: 218,
  },
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sparkleOne: {
    position: 'absolute',
    top: 20,
    left: 96,
  },
  sparkleTwo: {
    position: 'absolute',
    top: 22,
    left: 264,
  },
  sparkleThree: {
    position: 'absolute',
    top: 82,
    left: 272,
  },
  titleRow: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.whiteGhost,
    ...shadows.cardSoft,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
  },
  subtitle: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 16,
    color: colors.whiteSoft,
  },
});
