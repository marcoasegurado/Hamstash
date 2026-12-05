import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { formatCurrency } from '@/lib/formatters';
import { colors, fonts } from '@/theme';

type DonutSegment = {
  id: string;
  color: string;
  /** Exact share of the total, 0–1. */
  share: number;
};

type DonutChartProps = {
  segments: DonutSegment[];
  total: number;
  size?: number;
};

const STROKE = 18;
/** White gap between segments, in pixels along the ring. */
const SEGMENT_GAP = 3;

/** Spending donut from Figma node 46:142, drawn with react-native-svg. */
export function DonutChart({ segments, total, size = 160 }: DonutChartProps) {
  const center = size / 2;
  const radius = (size - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <View
      style={[styles.wrapper, { width: size, height: size }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Total spent ${formatCurrency(total)}`}>
      <Svg width={size} height={size}>
        {segments.length === 0 ? (
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={colors.pill}
            strokeWidth={STROKE}
          />
        ) : (
          <G rotation={-90} origin={`${center}, ${center}`}>
            {segments.map((segment) => {
              const length = segment.share * circumference;
              const dash = Math.max(length - SEGMENT_GAP, 0.5);
              const circle = (
                <Circle
                  key={segment.id}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={STROKE}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += length;
              return circle;
            })}
          </G>
        )}
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
          {formatCurrency(total)}
        </Text>
        <Text style={styles.caption}>Total spent</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  center: {
    position: 'absolute',
    width: '72%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
    textAlign: 'center',
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 14,
    color: colors.textMuted,
  },
});
