import { Sparkle } from 'lucide-react-native';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

const wave = require('@/assets/images/auth/header-wave.png');
const mascot = require('@/assets/images/auth/mascot.png');
const paw = require('@/assets/images/auth/paw.png');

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
      <Text style={[styles.coinText, { fontSize: Math.round(size * 0.44) }]}>₱</Text>
    </View>
  );
}

/** Purple hero used by Login and Sign up (Figma nodes 1:2 / 2:2). */
export function AuthHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.header}>
      <Image source={wave} style={styles.wave} resizeMode="cover" />

      <Text style={[styles.brand, { top: insets.top + 14 }]}>Hamstash</Text>

      <Coin size={32} top={118} left={28} />
      <Coin size={28} top={92} right={32} />
      <Coin size={22} top={170} right={70} />

      <Sparkle size={16} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
      <Sparkle size={12} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
      <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />

      <View style={styles.paws}>
        <Image source={paw} style={styles.paw} resizeMode="contain" />
        <Image source={paw} style={styles.paw} resizeMode="contain" />
      </View>

      <Image source={mascot} style={styles.mascot} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 210,
    position: 'relative',
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  wave: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: 210,
  },
  brand: {
    position: 'absolute',
    alignSelf: 'center',
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.white,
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
    top: 96,
    left: 84,
  },
  sparkleTwo: {
    position: 'absolute',
    top: 120,
    left: 250,
  },
  sparkleThree: {
    position: 'absolute',
    top: 170,
    left: 60,
  },
  paws: {
    position: 'absolute',
    bottom: -11,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  paw: {
    width: 30,
    height: 22,
  },
  mascot: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    width: 140,
    height: 132,
  },
});
