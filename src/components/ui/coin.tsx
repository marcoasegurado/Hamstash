import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

type CoinProps = {
  size: number;
  top: number;
  left?: number;
  right?: number;
  /**
   * Overrides the default glyph size (half the coin). The Figma headers use
   * slightly smaller glyphs in the hero: 24→13, 28→14 in the tab headers and
   * 0.44 × size on the auth hero.
   */
  labelSize?: number;
};

/** Decorative peso coin used in the purple headers (Figma brand marks). */
export function Coin({ size, top, left, right, labelSize }: CoinProps) {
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
      <Text style={[styles.label, { fontSize: labelSize ?? Math.round(size / 2) }]}>₱</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  coin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coin,
    borderWidth: 2,
    borderColor: colors.coinDark,
  },
  label: {
    fontFamily: fonts.bold,
    color: colors.coinText,
  },
});
