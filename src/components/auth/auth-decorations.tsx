import { StyleSheet, View } from 'react-native';

import { Mascot } from './mascot';
import { Paw } from './paw';

/**
 * Mascot and paws sit on the edge between the purple header and the white
 * card, so they live outside the header (Android clips overflowing children).
 */
export function AuthDecorations() {
  return (
    <View
      style={styles.overlay}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <View style={styles.mascot}>
        <Mascot />
      </View>
      <View style={styles.paws}>
        <Paw />
        <Paw />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 88,
    left: 0,
    right: 0,
    height: 133,
    zIndex: 3,
  },
  mascot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  paws: {
    position: 'absolute',
    top: 111,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
});
