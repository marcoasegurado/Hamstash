import { Plus, Sparkle } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { colors, fonts, layout, spacing } from '@/theme';

type CoinProps = {
  size: number;
  top: number;
  left?: number;
  right?: number;
};

function Coin({ size, top, left, right }: CoinProps) {
  return (
    <View
      style={[
        styles.coin,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          top,
          left,
          right,
        },
      ]}>
      <Text style={[styles.coinText, { fontSize: size >= 24 ? 13 : 10 }]}>₱</Text>
    </View>
  );
}

type CategoriesHeaderProps = {
  onAdd: () => void;
};

/** Purple header for the Categories screen (Figma node 33:2). */
export function CategoriesHeader({ onAdd }: CategoriesHeaderProps) {
  const insets = useSafeAreaInsets();
  const headerHeight = insets.top + 116;

  return (
    <View style={[styles.header, { height: headerHeight }]}>
      <View style={styles.wave} pointerEvents="none">
        <PurpleWave />
      </View>

      <View style={styles.decorations} pointerEvents="none">
        <Coin size={26} top={10} left={24} />
        <Coin size={26} top={52} left={214} />
        <Coin size={20} top={12} left={168} />

        <Sparkle size={14} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
      </View>

      <View style={[styles.titleRow, { top: insets.top + 24 }]}>
        <Text style={styles.title} numberOfLines={1}>
          Categories
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add category"
          hitSlop={8}
          onPress={onAdd}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
          <Plus size={20} color={colors.white} strokeWidth={2.5} />
        </Pressable>
      </View>

      <Text style={[styles.subtitle, { top: insets.top + 74 }]}>Organize your spending.</Text>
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
  coin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coin,
    borderWidth: 2,
    borderColor: colors.coinDark,
  },
  coinText: {
    fontFamily: fonts.bold,
    color: colors.coinText,
  },
  sparkleOne: {
    position: 'absolute',
    top: 20,
    left: 96,
  },
  sparkleTwo: {
    position: 'absolute',
    top: 26,
    left: 264,
  },
  sparkleThree: {
    position: 'absolute',
    top: 104,
    left: 300,
  },
  titleRow: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.whiteGhost,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  subtitle: {
    position: 'absolute',
    left: layout.screenPadding,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.whiteSoft,
  },
});
