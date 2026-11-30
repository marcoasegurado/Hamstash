import Svg, { Circle, Ellipse } from 'react-native-svg';

import { colors } from '@/theme';

/** Hamster avatar from Figma node 4:11, exported as vector shapes. */
export function HamsterAvatar({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 48) / 44} viewBox="0 0 44 48" fill="none">
      <Circle cx={9} cy={7} r={7} fill={colors.hamsterFur} />
      <Circle cx={35} cy={7} r={7} fill={colors.hamsterFur} />
      <Circle cx={22} cy={26} r={21} fill={colors.hamsterFur} stroke={colors.white} strokeWidth={2} />
      <Ellipse cx={16} cy={24} rx={3} ry={4} fill={colors.text} />
      <Ellipse cx={28} cy={24} rx={3} ry={4} fill={colors.text} />
      <Ellipse cx={22} cy={34} rx={4} ry={3} fill={colors.hamsterPinkDark} />
      <Ellipse cx={11} cy={33.5} rx={5} ry={3.5} fill={colors.hamsterPink} fillOpacity={0.85} />
      <Ellipse cx={33} cy={33.5} rx={5} ry={3.5} fill={colors.hamsterPink} fillOpacity={0.85} />
    </Svg>
  );
}
