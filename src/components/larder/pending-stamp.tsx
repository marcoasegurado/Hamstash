import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

/**
 * Marks an entry saved without a connection: it is on the phone, but it has
 * not reached the ledger yet (PLAN.md step 23).
 */
export function PendingStamp() {
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel="Saved on this phone, waiting to sync"
      style={styles.stamp}>
      <Text style={styles.text}>PENDING</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    flexShrink: 0,
    borderWidth: 1,
    borderColor: colors.inkMuted,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 7,
    lineHeight: 9,
    letterSpacing: 0.6,
    color: colors.inkMuted,
  },
});
