import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { DURATION, SPRING } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Scale while the finger is down (0.95–1). */
  activeScale?: number;
  /** Opacity while the finger is down (1 keeps it solid). */
  activeOpacity?: number;
};

/**
 * Shared press feedback from ANIMATIONS.md section 5.2: a quick scale down and
 * a spring back. Falls back to opacity only when the system "Reduce Motion"
 * setting is on.
 */
export function PressableScale({
  style,
  children,
  activeScale = 0.97,
  activeOpacity = 0.9,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const isReducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  // Never leave a disabled control stuck at its pressed look.
  useEffect(() => {
    if (!disabled) return;
    scale.value = 1;
    opacity.value = 1;
  }, [disabled, opacity, scale]);

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        opacity.value = withTiming(activeOpacity, { duration: DURATION.fast });
        if (!isReducedMotion) {
          scale.value = withTiming(activeScale, { duration: DURATION.fast });
        }
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        opacity.value = withTiming(1, { duration: DURATION.fast });
        scale.value = withSpring(1, SPRING.press);
        onPressOut?.(event);
      }}
      style={[style, animatedStyle]}>
      {children}
    </AnimatedPressable>
  );
}
