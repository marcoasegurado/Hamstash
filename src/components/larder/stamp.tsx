import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

/** The bordered "5 DAYS TO GO" stamp in the corner of the status slab. */
export function Stamp({ label }: { label: string }) {
  return (
    <View style={styles.stamp} accessibilityRole="text">
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    alignSelf: 'flex-start',
    borderWidth: 1.4,
    borderColor: colors.ink,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
});
