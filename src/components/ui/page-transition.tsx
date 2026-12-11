import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useMotion } from '@/hooks/use-motion';
import { DURATION, EASING, MOTION } from '@/theme';

type PageTransitionProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** How far the page travels in from the right. */
  offset?: number;
};

/**
 * Page navigation recipe: a subtle 16px horizontal slide combined with a fade
 * over 260 ms. The native stack/tab transition supplies the same fade, so the
 * content never flashes before it is in place. Reduced motion removes the
 * slide and keeps only the short fade.
 */
export function PageTransition({ children, style, offset = MOTION.pageOffset }: PageTransitionProps) {
  const { duration, distance } = useMotion();
  const progress = useSharedValue(0);
  const travel = distance(offset);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: duration(DURATION.navigation),
      easing: EASING.enter,
    });
  }, [duration, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateX: (1 - progress.value) * travel }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
