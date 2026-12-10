import { useEffect } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, DURATION, EASING, shadows } from '@/theme';

type ToggleSwitchProps = {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel: string;
};

const TRACK_WIDTH = 40;
const TRACK_HEIGHT = 24;
const THUMB_SIZE = 20;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - 4;

/** Small purple switch used to pause and resume recurring transactions. */
export function ToggleSwitch({
  value,
  onValueChange,
  disabled,
  accessibilityLabel,
}: ToggleSwitchProps) {
  const isReducedMotion = useReducedMotion();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    // Track and thumb travel together; reduced motion swaps the slide for a
    // quick fade of the track colour only.
    progress.value = withTiming(value ? 1 : 0, {
      duration: isReducedMotion ? DURATION.feedback : DURATION.micro,
      easing: EASING.move,
    });
  }, [isReducedMotion, progress, value]);

  const thumbStyle = useAnimatedStyle(() => {
    const travel = isReducedMotion ? (value ? THUMB_TRAVEL : 0) : progress.value * THUMB_TRAVEL;
    return { transform: [{ translateX: travel }] };
  });

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.pill, colors.primary],
    ),
  }));

  return (
    <PressableScale
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onValueChange(!value)}
      activeScale={0.94}
      style={[styles.track, trackStyle as StyleProp<ViewStyle>]}>
      <Animated.View style={[styles.thumb, thumbStyle]} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    justifyContent: 'center',
    padding: 2,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.white,
    ...shadows.cardSoft,
  },
});
