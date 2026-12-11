import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { MoodMascot } from '@/components/larder/mood-mascot';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useMotion } from '@/hooks/use-motion';
import { colors, EASING, fonts, MOTION } from '@/theme';
import type { TransactionType } from '@/types/models';

type SavedToastProps = {
  type: TransactionType;
  title: string;
  detail: string;
  amount: string;
  /** Omitted when the save cannot be undone (for example, an edit). */
  onUndo?: () => void;
  visible: boolean;
};

/**
 * The "transaction saved" slip (Figma node 119:464). It drops in below the
 * status bar after a save and stays until the provider dismisses it.
 */
export function SavedToast({ type, title, detail, amount, onUndo, visible }: SavedToastProps) {
  const { distance, duration } = useMotion();
  const progress = useSharedValue(0);
  const accent = type === 'expense' ? colors.moneyOut : colors.moss;
  // Negative travel: the slip starts slightly above and drops into place.
  const travel = -distance(8);

  useEffect(() => {
    progress.value = withTiming(visible ? 1 : 0, {
      duration: duration(visible ? MOTION.toastEnter : MOTION.toastExit),
      easing: visible ? EASING.enter : EASING.exit,
    });
  }, [duration, progress, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * travel }],
  }));

  return (
    <Animated.View
      style={animatedStyle}
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${title}. ${amount}`}>
      <View style={styles.card}>
        <View style={[styles.accent, { backgroundColor: accent }]} />

        <View style={styles.mascotField}>
          <MoodMascot mood="happy" width={40} height={40} />
        </View>

        <View style={styles.separator} />

        <Text style={styles.eyebrow} numberOfLines={1}>
          LEDGER UPDATED
        </Text>

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <Text style={styles.detail} numberOfLines={1}>
          {detail}
        </Text>

        <Text
          style={styles.amount}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}>
          {amount}
        </Text>

        {onUndo ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Undo this entry"
            hitSlop={8}
            activeScale={0.95}
            activeOpacity={0.6}
            onPress={onUndo}
            style={[styles.undo, { borderColor: accent }]}>
            <Text style={[styles.undoLabel, { color: accent }]}>UNDO</Text>
          </PressableScale>
        ) : null}

        <View style={styles.baseline} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 78,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  mascotField: {
    position: 'absolute',
    left: 11,
    top: 16,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
    borderWidth: 0.8,
    borderColor: colors.ink,
  },
  separator: {
    position: 'absolute',
    left: 65,
    top: 10,
    width: 1,
    height: 56,
    backgroundColor: colors.ledgerRule,
  },
  eyebrow: {
    position: 'absolute',
    left: 77,
    top: 8,
    fontFamily: fonts.mono,
    fontSize: 7.3,
    lineHeight: 11,
    letterSpacing: 0.55,
    color: colors.inkMuted,
  },
  title: {
    position: 'absolute',
    left: 77,
    top: 22,
    width: 130,
    fontFamily: fonts.displaySemiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  detail: {
    position: 'absolute',
    left: 77,
    top: 45,
    width: 150,
    fontFamily: fonts.monoRegular,
    fontSize: 7.6,
    lineHeight: 13,
    letterSpacing: 0.05,
    color: colors.inkMuted,
  },
  amount: {
    position: 'absolute',
    right: 13,
    top: 17,
    maxWidth: 120,
    fontFamily: fonts.display,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
    color: colors.ink,
  },
  undo: {
    position: 'absolute',
    right: 13,
    top: 45,
    width: 45,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.9,
  },
  undoLabel: {
    fontFamily: fonts.mono,
    fontSize: 7.2,
    lineHeight: 11,
    letterSpacing: 0.5,
  },
  baseline: {
    position: 'absolute',
    left: 65,
    right: 13,
    top: 66,
    height: 1,
    backgroundColor: colors.ledgerRule,
  },
});
