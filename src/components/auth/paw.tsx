import Svg, { Ellipse } from 'react-native-svg';

import { colors } from '@/theme';

/** One of the hamster's front paws (Figma node 1:64), rebuilt as vectors. */
export function Paw() {
  return (
    <Svg width={30} height={22} viewBox="0 0 30 22" fill="none">
      <Ellipse cx={15} cy={11} rx={15} ry={11} fill={colors.hamsterFur} />
      <Ellipse
        cx={15}
        cy={11}
        rx={13.5}
        ry={9.5}
        stroke={colors.hamsterPawOutline}
        strokeWidth={3}
      />
    </Svg>
  );
}
