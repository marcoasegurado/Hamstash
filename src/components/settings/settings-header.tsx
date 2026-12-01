import { Sparkle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { Coin } from '@/components/ui/coin';
import { colors, fonts, layout } from '@/theme';

/** Purple header for the Settings screen (Figma node 34:2). */
export function SettingsHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { height: insets.top + 116 }]}>
      <View style={styles.wave} pointerEvents="none">
        <PurpleWave />
      </View>

      <View style={styles.decorations} pointerEvents="none">
        <Coin size={26} top={10} left={24} />
        <Coin size={28} top={54} left={226} />
        <Coin size={22} top={100} left={300} />

        <Sparkle size={14} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
      </View>

      <Text style={[styles.title, { top: insets.top + 24 }]}>Settings</Text>
      <Text style={[styles.subtitle, { top: insets.top + 74 }]}>Manage your account.</Text>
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
    top: 26,
    left: 272,
  },
  sparkleThree: {
    position: 'absolute',
    top: 102,
    left: 170,
  },
  title: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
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
