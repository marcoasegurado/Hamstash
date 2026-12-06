import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Perforation } from '@/components/larder/perforation';
import { Stamp } from '@/components/larder/stamp';
import { colors, fonts } from '@/theme';

/**
 * Sage bookplate for Settings (Figma node 118:450). "The Keeper's Record"
 * groups the account, the allowance rules and the access controls.
 */
export function SettingsHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <Text style={styles.eyebrow} numberOfLines={1}>
            {'THE LARDER  /  KEEPER’S RECORD'}
          </Text>
          <Stamp label="KEEPER 01" compact />
        </View>

        <Text
          style={styles.title}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.76}>
          Settings
        </Text>

        <Text style={styles.subtitle} numberOfLines={1}>
          ACCOUNT  ·  ALLOWANCE  ·  ACCESS
        </Text>
      </View>

      <View style={styles.perforation} pointerEvents="none">
        <Perforation />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.sage,
  },
  inner: {
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  eyebrow: {
    flex: 1,
    minWidth: 0,
    marginTop: 2,
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.9,
    color: colors.ink,
  },
  title: {
    marginTop: 3,
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 45,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  subtitle: {
    marginTop: 16,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.6,
    color: colors.ink,
  },
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
});
