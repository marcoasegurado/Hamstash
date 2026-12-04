import { ArrowLeft, Sparkle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { Coin } from '@/components/ui/coin';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, layout, spacing } from '@/theme';

type AddTransactionHeaderProps = {
  onBack: () => void;
  title?: string;
};

/** Purple header for the Add/Edit transaction modal (Figma node 27:2). */
export function AddTransactionHeader({
  onBack,
  title = 'Add transaction',
}: AddTransactionHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { height: insets.top + 126 }]}>
      <View style={styles.wave} pointerEvents="none">
        <PurpleWave />
      </View>

      <View style={styles.decorations} pointerEvents="none">
        <Coin size={26} top={10} left={24} />
        <Coin size={20} top={12} left={180} />
        <Coin size={26} top={54} left={304} />

        <Sparkle size={14} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
      </View>

      <View style={[styles.topBar, { top: insets.top + 24 }]}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={onBack}
          activeScale={0.95}
          activeOpacity={0.7}
          style={styles.backButton}>
          <ArrowLeft size={20} color={colors.white} strokeWidth={2.25} />
        </PressableScale>

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <View style={styles.spacer} />
      </View>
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
    top: 24,
    left: 250,
  },
  sparkleThree: {
    position: 'absolute',
    top: 98,
    left: 66,
  },
  topBar: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.whiteGhost,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.white,
  },
  spacer: {
    width: 40,
    height: 40,
  },
});
