import { useEffect, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import {
  runOnJS,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { DURATION, EASING } from '@/theme';

type AnimatedAmountProps = {
  value: number;
  /** Turns the in-flight number into display text, e.g. formatCurrency. */
  format: (value: number) => string;
  style?: StyleProp<TextStyle>;
  duration?: number;
};

/**
 * Counts up to `value` with Reanimated. The number runs on the UI thread; only
 * the rendered text is mirrored into React state, because <Text> cannot read
 * animated props the way <TextInput> can.
 */
export function AnimatedAmount({
  value,
  format,
  style,
  duration = DURATION.progress,
}: AnimatedAmountProps) {
  const isReducedMotion = useReducedMotion();
  const animated = useSharedValue(isReducedMotion ? value : 0);
  const [display, setDisplay] = useState(isReducedMotion ? value : 0);

  useEffect(() => {
    if (isReducedMotion) {
      animated.value = value;
      setDisplay(value);
      return;
    }

    animated.value = withTiming(value, { duration, easing: EASING.out });
  }, [value, duration, isReducedMotion, animated]);

  useAnimatedReaction(
    () => Math.round(animated.value * 100) / 100,
    (current) => {
      runOnJS(setDisplay)(current);
    },
  );

  return (
    <Text style={style} numberOfLines={1} adjustsFontSizeToFit>
      {format(display)}
    </Text>
  );
}
