import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors } from '@/theme';

/** The torn-paper edge under the status slab (Figma node 105:296). */
export function Perforation() {
  const { width } = useWindowDimensions();
  const holes = Math.max(2, Math.ceil(width / 16) + 1);

  return (
    <View style={styles.band} pointerEvents="none">
      {Array.from({ length: holes }, (_, index) => (
        <View key={index} style={styles.hole} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    height: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    overflow: 'hidden',
  },
  hole: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: colors.paper,
  },
});
