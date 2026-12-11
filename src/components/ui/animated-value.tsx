import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useMotion } from '@/hooks/use-motion';
import { DURATION, EASING, MOTION } from '@/theme';

type AnimatedValueProps<T extends string | number> = {
  /** Changing this value starts the crossfade. */
  value: T;
  children: (value: T) => ReactNode;
  /** Applied to each value layer (layout, type styles). */
  style?: StyleProp<ViewStyle>;
  /** Applied to the outer wrapper. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Vertical travel of the crossfade. */
  offset?: number;
};

/**
 * Financial values crossfade with a 6px vertical shift when their data
 * changes (Motion Guidelines — "Amounts and seed counts"). The outgoing value
 * stays visible underneath while the new one settles, so the eye can follow
 * the change. Nothing animates when the number is unchanged.
 */
export function AnimatedValue<T extends string | number>({
  value,
  children,
  style,
  containerStyle,
  offset = MOTION.amountOffset,
}: AnimatedValueProps<T>) {
  const { duration, distance } = useMotion();
  const [state, setState] = useState<{ displayed: T; previous: T | null }>({
    displayed: value,
    previous: null,
  });
  const progress = useSharedValue(1);
  const travel = distance(offset);

  const clearPrevious = useCallback(() => {
    setState((current) =>
      current.previous === null ? current : { ...current, previous: null },
    );
  }, []);

  useEffect(() => {
    if (value === state.displayed) return;

    setState({ displayed: value, previous: state.displayed });
    progress.value = 0;
    progress.value = withTiming(
      1,
      { duration: duration(DURATION.standard), easing: EASING.move },
      (finished) => {
        if (finished) runOnJS(clearPrevious)();
      },
    );
  }, [clearPrevious, duration, progress, state.displayed, value]);

  const incomingStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * travel }],
  }));

  const outgoingStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ translateY: -progress.value * travel }],
  }));

  return (
    <View style={containerStyle}>
      {state.previous !== null ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.outgoing, style, outgoingStyle]}>
          {children(state.previous)}
        </Animated.View>
      ) : null}

      <Animated.View style={[style, incomingStyle]}>{children(state.displayed)}</Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  outgoing: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
});
