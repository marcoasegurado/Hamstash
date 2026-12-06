import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

type StampProps = {
  label: string;
  /** The smaller 66 × 24 stamp used by the Categories shelf index. */
  compact?: boolean;
};

/** The bordered "5 DAYS TO GO" stamp in the corner of the status slab. */
export function Stamp({ label, compact = false }: StampProps) {
  return (
    <View style={[styles.stamp, compact && styles.stampCompact]} accessibilityRole="text">
      <Text
        style={[styles.label, compact && styles.labelCompact]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}>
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
  stampCompact: {
    minWidth: 66,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 0,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  labelCompact: {
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 0.3,
  },
});
