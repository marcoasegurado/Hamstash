import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/theme';

/** Hamster mascot from Figma node 1:16, rebuilt as vectors (transparent). */
export function Mascot() {
  return (
    <Svg width={140} height={132} viewBox="0 0 140 132" fill="none">
      <Circle cx={21} cy={23} r={17} fill={colors.hamsterFur} />
      <Circle cx={21} cy={23} r={9} fill={colors.hamsterPink} />
      <Circle cx={119} cy={23} r={17} fill={colors.hamsterFur} />
      <Circle cx={119} cy={23} r={9} fill={colors.hamsterPink} />

      <Ellipse cx={70} cy={74} rx={68} ry={58} fill={colors.hamsterFur} />
      <Ellipse
        cx={70}
        cy={41}
        rx={32}
        ry={17}
        fill={colors.coinDark}
        fillOpacity={0.35}
      />
      <Ellipse
        cx={31}
        cy={88}
        rx={17}
        ry={12}
        fill={colors.hamsterPink}
        fillOpacity={0.85}
      />
      <Ellipse
        cx={109}
        cy={88}
        rx={17}
        ry={12}
        fill={colors.hamsterPink}
        fillOpacity={0.85}
      />

      <Ellipse cx={44} cy={65.5} rx={6} ry={7.5} fill={colors.text} />
      <Circle cx={43} cy={62} r={2} fill={colors.white} />
      <Ellipse cx={96} cy={65.5} rx={6} ry={7.5} fill={colors.text} />
      <Circle cx={95} cy={62} r={2} fill={colors.white} />

      <Ellipse cx={70} cy={79} rx={7} ry={5} fill={colors.hamsterPinkDark} />
      <Path
        d="M61 86C64 92 68 92 70 87C72 92 76 92 79 86"
        stroke={colors.text}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
