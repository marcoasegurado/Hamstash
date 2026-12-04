import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Mascot } from '@/components/auth/mascot';
import { colors, DELAY, DURATION, EASING, fonts, SPRING } from '@/theme';

type SaveSuccessProps = {
  onDone: () => void;
};

const COIN_SIZE = 26;

/**
 * Save-success flourish (PLAN.md step 12): the mascot pops in and a peso coin
 * lands in its cheek. Reanimated only — no extra library. Reduced motion skips
 * the sequence and reports done straight away.
 */
export function SaveSuccess({ onDone }: SaveSuccessProps) {
  const isReducedMotion = useReducedMotion();

  // Keep the latest callback without restarting the sequence on re-render.
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const scrim = useSharedValue(0);
  const mascotScale = useSharedValue(0.9);
  const coinOpacity = useSharedValue(0);
  const coinX = useSharedValue(-44);
  const coinY = useSharedValue(58);
  const coinScale = useSharedValue(0.6);
  const labelOpacity = useSharedValue(0);

  useEffect(() => {
    if (isReducedMotion) {
      onDoneRef.current();
      return;
    }

    const landAt = DURATION.slow;

    scrim.value = withTiming(1, { duration: DURATION.fast });
    mascotScale.value = withSpring(1, SPRING.pop);

    coinOpacity.value = withTiming(1, { duration: DURATION.fast });
    coinX.value = withTiming(0, { duration: landAt, easing: EASING.out });
    coinY.value = withTiming(0, { duration: landAt, easing: EASING.out });
    coinScale.value = withTiming(1, { duration: landAt, easing: EASING.out });
    coinOpacity.value = withDelay(landAt + DELAY.beat, withTiming(0, { duration: DURATION.fast }));
    labelOpacity.value = withDelay(landAt, withTiming(1, { duration: DURATION.normal }));

    // Navigation waits for the flourish plus a short tail so it never blocks the UI.
    const timer = setTimeout(() => onDoneRef.current(), landAt + DELAY.beat + DURATION.slow);
    return () => clearTimeout(timer);
  }, [
    isReducedMotion,
    scrim,
    mascotScale,
    coinOpacity,
    coinX,
    coinY,
    coinScale,
    labelOpacity,
  ]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));
  const mascotStyle = useAnimatedStyle(() => ({ transform: [{ scale: mascotScale.value }] }));
  const coinStyle = useAnimatedStyle(() => ({
    opacity: coinOpacity.value,
    transform: [
      { translateX: coinX.value },
      { translateY: coinY.value },
      { scale: coinScale.value },
    ],
  }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: labelOpacity.value }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}
      accessibilityLiveRegion="polite"
      accessibilityLabel="Transaction saved">
      <View style={styles.stage}>
        <View style={styles.mascotSlot}>
          <Animated.View style={mascotStyle}>
            <Mascot />
          </Animated.View>

          <Animated.View style={[styles.coin, coinStyle]} pointerEvents="none">
            <Text style={styles.coinLabel}>₱</Text>
          </Animated.View>
        </View>

        <Animated.Text style={[styles.label, labelStyle]}>Saved!</Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    zIndex: 10,
    elevation: 10,
  },
  stage: {
    alignItems: 'center',
    gap: 18,
  },
  mascotSlot: {
    width: 140,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Lands on the mascot's left cheek (viewBox 140×132: cx 31, cy 88).
  coin: {
    position: 'absolute',
    left: 18,
    top: 75,
    width: COIN_SIZE,
    height: COIN_SIZE,
    borderRadius: COIN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coin,
    borderWidth: 2,
    borderColor: colors.coinDark,
  },
  coinLabel: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.coinText,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.primaryDark,
  },
});
