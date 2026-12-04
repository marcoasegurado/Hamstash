import { Easing } from 'react-native-reanimated';

/**
 * Motion tokens from ANIMATIONS.md section 4. Keep every duration and easing
 * value here instead of hard-coding numbers inside screens and components.
 */
export const DURATION = {
  /** Press feedback (80–150 ms). */
  fast: 120,
  /** Small UI changes, fades, list items (150–250 ms). */
  normal: 200,
  /** Modals, sheets, screen-level movement (250–350 ms). */
  slow: 300,
  /** Count-up and progress-bar fill. */
  progress: 650,
  /** One half of the loading-skeleton breathing loop (a loop, not a transition). */
  pulse: 900,
} as const;

export const DELAY = {
  /** Short gap so a follow-up animation reads as a second beat. */
  beat: 120,
} as const;

export const EASING = {
  /** Entering elements. */
  out: Easing.out(Easing.cubic),
  /** Exiting elements. */
  in: Easing.in(Easing.cubic),
  /** Moving or resizing elements. */
  inOut: Easing.inOut(Easing.cubic),
} as const;

export const SPRING = {
  /** Press release: damped, no wobble. */
  press: { damping: 15, stiffness: 220 },
  /** Elements popping into place. */
  pop: { damping: 14, stiffness: 180 },
} as const;

export const STAGGER = {
  /** Gap between list items. */
  list: 40,
  /** Only the first items are staggered so long lists stay fast. */
  maxItems: 8,
} as const;
