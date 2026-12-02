import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Current height of the on-screen keyboard (0 when it is hidden).
 *
 * Expo SDK 54+ runs Android edge-to-edge, which means the window no longer
 * resizes itself when the keyboard opens — `adjustResize` is ignored. Screens
 * that hold text fields therefore have to make room for the keyboard manually.
 */
export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (event) => {
      setHeight(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      setHeight(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
}
