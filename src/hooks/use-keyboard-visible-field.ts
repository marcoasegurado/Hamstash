import { useCallback, useEffect, useRef } from 'react';
import {
  Keyboard,
  Platform,
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

/** Breathing room kept between the focused field and the keyboard. */
const FIELD_MARGIN = 16;
/** Android reports the keyboard once it has finished animating in. */
const MEASURE_DELAY_MS = 80;

type ScrollRef = { current: ScrollViewInstance | null };

/**
 * The keyboard overlays the screen (Expo runs Android edge-to-edge), so a
 * focused text field can end up hidden behind it. This scrolls the field just
 * above the keyboard, and does nothing when it is already visible.
 *
 * Pair it with `contentContainerStyle={{ paddingBottom: keyboardHeight }}` on
 * the ScrollView so there is room to scroll.
 */
export function useKeyboardVisibleField(scrollRef: ScrollRef) {
  const scrollY = useRef(0);
  const keyboardTop = useRef<number | null>(null);

  const ensureVisible = useCallback(() => {
    const top = keyboardTop.current;
    if (top === null) return;

    const input = TextInput.State.currentlyFocusedInput();
    if (!input) return;

    input.measureInWindow((_x, y, _width, height) => {
      const bottom = y + height;
      const limit = top - FIELD_MARGIN;
      if (bottom <= limit) return;

      scrollRef.current?.scrollTo({
        y: scrollY.current + (bottom - limit),
        animated: true,
      });
    });
  }, [scrollRef]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    let timer: ReturnType<typeof setTimeout> | null = null;

    const show = Keyboard.addListener(showEvent, (event) => {
      keyboardTop.current = event.endCoordinates.screenY;
      if (timer) clearTimeout(timer);
      timer = setTimeout(ensureVisible, MEASURE_DELAY_MS);
    });

    const hide = Keyboard.addListener(hideEvent, () => {
      keyboardTop.current = null;
      if (timer) clearTimeout(timer);
    });

    return () => {
      if (timer) clearTimeout(timer);
      show.remove();
      hide.remove();
    };
  }, [ensureVisible]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
  }, []);

  return { onScroll, ensureVisible };
}
