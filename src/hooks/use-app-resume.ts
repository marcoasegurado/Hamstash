import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/**
 * Runs `onResume` when the app comes back to the foreground. Screens use it to
 * retry a failed load (for example after airplane mode is turned off) without
 * the user having to pull to refresh.
 */
export function useAppResume(onResume: () => void): void {
  const callback = useRef(onResume);

  // Keep the newest callback without restarting the app-state subscription.
  useEffect(() => {
    callback.current = onResume;
  }, [onResume]);

  useEffect(() => {
    let previous = AppState.currentState;

    const subscription = AppState.addEventListener('change', (next) => {
      const wasAway = previous === 'inactive' || previous === 'background';
      previous = next;
      if (wasAway && next === 'active') callback.current();
    });

    return () => subscription.remove();
  }, []);
}
