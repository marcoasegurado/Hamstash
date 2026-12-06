import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

type ReportsIconProps = {
  size?: number;
  color?: string;
};

/** Bar-chart glyph from the History header (Figma node 49:96). */
export function ReportsIcon({ size = 20, color = colors.white }: ReportsIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" accessible={false}>
      <Path
        d="M3 11H5C5.55228 11 6 11.4477 6 12V17C6 17.5523 5.55228 18 5 18H3C2.44772 18 2 17.5523 2 17V12C2 11.4477 2.44772 11 3 11Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 7H11C11.5523 7 12 7.44772 12 8V17C12 17.5523 11.5523 18 11 18H9C8.44772 18 8 17.5523 8 17V8C8 7.44772 8.44772 7 9 7Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M15 2H17C17.5523 2 18 2.44772 18 3V17C18 17.5523 17.5523 18 17 18H15C14.4477 18 14 17.5523 14 17V3C14 2.44772 14.4477 2 15 2Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M1 18H19" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
