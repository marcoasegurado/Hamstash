import { StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';

import { colors } from '@/theme';

/**
 * Mascot face used on the Settings profile card (Figma node 34:30), rebuilt
 * from the exported 56×61 vector so it stays crisp at any density.
 */
export function ProfileAvatar() {
  return (
    <Svg
      width={56}
      height={61}
      viewBox="0 0 56 61"
      fill="none"
      style={styles.avatar}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Circle cx={12} cy={9} r={9} fill={colors.hamsterFur} />
      <Circle cx={44} cy={9} r={9} fill={colors.hamsterFur} />
      <Circle cx={28} cy={33} r={27} fill={colors.hamsterFur} stroke={colors.border} strokeWidth={2} />
      <Ellipse cx={20} cy={30} rx={4} ry={5} fill={colors.text} />
      <Ellipse cx={36} cy={30} rx={4} ry={5} fill={colors.text} />
      <Ellipse cx={28} cy={42.5} rx={5} ry={3.5} fill={colors.hamsterPinkDark} />
      <Ellipse
        cx={13.5}
        cy={42.5}
        rx={6.5}
        ry={4.5}
        fill={colors.hamsterPink}
        fillOpacity={0.85}
      />
      <Ellipse
        cx={42.5}
        cy={42.5}
        rx={6.5}
        ry={4.5}
        fill={colors.hamsterPink}
        fillOpacity={0.85}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  // The artwork is 61 tall; the design overlaps it 5px above the 56px slot.
  avatar: {
    marginTop: -5,
  },
});
