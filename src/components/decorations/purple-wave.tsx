import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

/** Soft flowing wave behind the purple screen headers (Figma node 35:17). */
export function PurpleWave() {
  return (
    <Svg
      width="100%"
      height={218}
      viewBox="0 0 419.144 218"
      fill="none"
      preserveAspectRatio="none">
      <Path
        d="M4.70068 42C62.7007 15 105.701 59 156.701 51C217.701 42 246.701 12 306.701 20C342.701 25 366.701 40 412.701 28V0H4.70068V42Z"
        fill={colors.waveLight}
        fillOpacity={0.2}
      />
      <Path
        d="M0.700682 71C53.7007 43 105.701 86 160.701 76C217.701 66 252.701 36 310.701 46C356.701 54 375.701 70 418.701 57"
        stroke={colors.waveStroke}
        strokeOpacity={0.28}
        strokeWidth={3}
      />
      <Path
        d="M2.70068 177C52.7007 151 98.7007 186 151.701 173C210.701 158 253.701 130 307.701 140C352.701 148 376.701 166 418.701 153"
        stroke={colors.waveDeep}
        strokeOpacity={0.24}
        strokeWidth={3}
      />
      <Path
        d="M4.70068 196C55.7007 170 98.7007 204 156.701 191C216.701 177 254.701 151 309.701 161C354.701 169 376.701 186 418.701 174"
        stroke={colors.waveStroke}
        strokeOpacity={0.22}
        strokeWidth={2}
      />
    </Svg>
  );
}
