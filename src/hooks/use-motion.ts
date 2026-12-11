import { useMemo } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { DURATION } from '@/theme';

/**
 * One place for the reduced-motion rule: spatial movement is replaced by a
 * short 120 ms crossfade. Components can keep their normal durations and ask
 * this hook for the safe value and travel distance.
 */
export function useMotion() {
  const isReducedMotion = useReducedMotion();

  return useMemo(
    () => ({
      isReducedMotion,
      /** 120 ms when reduced motion is on, otherwise the recipe duration. */
      duration: (preferred: number) => (isReducedMotion ? DURATION.feedback : preferred),
      /** No travel at all when reduced motion is on. */
      distance: (preferred: number) => (isReducedMotion ? 0 : preferred),
    }),
    [isReducedMotion],
  );
}
