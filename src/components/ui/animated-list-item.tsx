import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';

import { DURATION, EASING, STAGGER } from '@/theme';

type AnimatedListItemProps = {
  /** Position in its list, used for the stagger delay. */
  index: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Fades and slides a list item in, staggering the first few items only
 * (ANIMATIONS.md sections 4 and 5.1). Reduced motion turns the entrance off.
 */
export function AnimatedListItem({ index, children, style }: AnimatedListItemProps) {
  const isReducedMotion = useReducedMotion();
  const delay = Math.min(index, STAGGER.maxItems) * STAGGER.list;

  return (
    <Animated.View
      style={style}
      entering={
        isReducedMotion
          ? FadeIn.duration(DURATION.feedback)
          : FadeInDown.delay(delay).duration(DURATION.standard).easing(EASING.enter)
      }
      layout={isReducedMotion ? undefined : LinearTransition.duration(DURATION.standard)}>
      {children}
    </Animated.View>
  );
}
