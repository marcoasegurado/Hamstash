import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useMotion } from '@/hooks/use-motion';
import { DURATION, EASING, MOTION } from '@/theme';

type MotionSheetVariant = 'sheet' | 'dialog' | 'screen';

type MotionSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Sheet rises from the bottom, dialog settles in the middle, screen fades across. */
  variant?: MotionSheetVariant;
  /** Set to a colour to render the dimmed layer; omit for full-screen editors. */
  backdropColor?: string;
  backdropStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  dismissLabel?: string;
  /** Lift bottom sheets above the keyboard. */
  keyboardPadding?: boolean;
  children: ReactNode;
};

/**
 * Shared modal transition (Motion Guidelines — "Sheet or dialog"): the content
 * enters with a 20–24px upward movement and a 220 ms fade, while the backdrop
 * fades in over 120 ms. The modal stays mounted until the exit finishes, so
 * closing never snaps. Reduced motion removes the travel and keeps the fade.
 */
export function MotionSheet({
  visible,
  onClose,
  variant = 'sheet',
  backdropColor,
  backdropStyle,
  contentStyle,
  dismissLabel = 'Close this form',
  keyboardPadding = false,
  children,
}: MotionSheetProps) {
  const { duration, distance } = useMotion();
  const keyboardHeight = useKeyboardHeight();
  const [isMounted, setIsMounted] = useState(visible);
  const mountedRef = useRef(visible);

  const contentProgress = useSharedValue(visible ? 1 : 0);
  const backdropProgress = useSharedValue(visible ? 1 : 0);

  const finishExit = useCallback(() => {
    mountedRef.current = false;
    setIsMounted(false);
  }, []);

  useEffect(() => {
    if (visible) {
      mountedRef.current = true;
      setIsMounted(true);

      contentProgress.value = 0;
      backdropProgress.value = 0;
      contentProgress.value = withTiming(1, {
        duration: duration(
          variant === 'screen' ? DURATION.navigation : DURATION.standard,
        ),
        easing: EASING.enter,
      });
      backdropProgress.value = withTiming(1, {
        duration: duration(MOTION.backdrop),
        easing: EASING.enter,
      });
      return;
    }

    if (!mountedRef.current) return;

    contentProgress.value = withTiming(
      0,
      { duration: duration(DURATION.standard), easing: EASING.exit },
      (finished) => {
        if (finished) runOnJS(finishExit)();
      },
    );
    backdropProgress.value = withTiming(0, {
      duration: duration(MOTION.backdrop),
      easing: EASING.exit,
    });
  }, [backdropProgress, contentProgress, duration, finishExit, variant, visible]);

  const travel = variant === 'screen' ? distance(MOTION.pageOffset) : distance(
    variant === 'dialog' ? MOTION.dialogOffset : MOTION.sheetOffset,
  );
  const isScreen = variant === 'screen';

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentProgress.value,
    transform: [
      { translateY: isScreen ? 0 : (1 - contentProgress.value) * travel },
      { translateX: isScreen ? (1 - contentProgress.value) * travel : 0 },
    ],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropProgress.value,
  }));

  return (
    <Modal
      visible={isMounted}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}>
      <View
        style={[
          styles.root,
          variant === 'sheet' && styles.sheetRoot,
          variant === 'dialog' && styles.dialogRoot,
          keyboardPadding && { paddingBottom: keyboardHeight },
        ]}>
        {backdropColor ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: backdropColor },
              backdropStyle,
              backdropAnimatedStyle,
            ]}
          />
        ) : null}

        {backdropColor ? (
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel={dismissLabel}
            onPress={onClose}
          />
        ) : null}

        <Animated.View style={[styles.content, contentStyle, contentAnimatedStyle]}>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  sheetRoot: {
    justifyContent: 'flex-end',
  },
  dialogRoot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
  },
});
