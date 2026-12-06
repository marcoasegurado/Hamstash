import { useEffect } from 'react';
import { StyleSheet, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, DURATION, EASING, radii } from '@/theme';

const MIN_OPACITY = 0.4;

type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  /** Offsets the pulse so neighbouring blocks are not perfectly in sync. */
  delay?: number;
  style?: StyleProp<ViewStyle>;
  /** Fill colour. Defaults to the purple `pill` token for older screens. */
  color?: string;
};

/**
 * Loading placeholder block that gently pulses (opacity only, so it stays on
 * the UI thread). The loop is cancelled on unmount and disabled when the
 * system "Reduce Motion" setting is on.
 */
export function Skeleton({
  width = '100%',
  height = 12,
  radius = radii.sm,
  delay = 0,
  style,
  color = colors.pill,
}: SkeletonProps) {
  const isReducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (isReducedMotion) {
      opacity.value = 1;
      return;
    }

    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(MIN_OPACITY, { duration: DURATION.pulse, easing: EASING.inOut }),
        -1,
        true,
      ),
    );

    return () => cancelAnimation(opacity);
  }, [delay, isReducedMotion, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.base,
        { width, height, borderRadius: radius, backgroundColor: color },
        style,
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.pill,
  },
});
