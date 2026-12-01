import { Sparkle } from 'lucide-react-native';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Coin } from '@/components/ui/coin';
import { colors, fonts } from '@/theme';

const wave = require('@/assets/images/auth/header-wave.png');

/** Purple hero used by Login and Sign up (Figma nodes 1:2 / 2:2). */
export function AuthHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.header}>
      <Image source={wave} style={styles.wave} resizeMode="cover" />

      <Text style={[styles.brand, { top: insets.top + 14 }]}>Hamstash</Text>

      <Coin size={32} top={118} left={28} labelSize={14} />
      <Coin size={28} top={92} right={32} labelSize={12} />
      <Coin size={22} top={170} right={70} labelSize={10} />

      <Sparkle size={16} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
      <Sparkle size={12} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
      <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 210,
    position: 'relative',
    justifyContent: 'flex-end',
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
});
