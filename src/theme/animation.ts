import { Easing } from 'react-native-reanimated';

/**
 * Motion tokens from the Figma "Motion Guidelines — The Larder" page and
 * ANIMATIONS.md. These are the only durations and easing curves screens should
 * use; keep new numbers out of components.
 */
export const DURATION = {
  /** Press feedback — a tap must acknowledge instantly. */
  feedback: 120,
  /** Toggles, chips, selections and other micro-interactions. */
  micro: 180,
  /** Standard changes: fades, amounts, list items. */
  standard: 220,
  /** Page transitions. */
  navigation: 260,
  /** Mascot moods and other deliberately expressive beats. */
  expressive: 360,

  // Names kept for older components. They now point at the same values above.
  fast: 120,
  normal: 220,
  slow: 260,
  progress: 220,
  amount: 220,
  /** One half of the loading-skeleton breathing loop (a loop, not a transition). */
  pulse: 900,
} as const;

const ENTER = Easing.bezier(0.22, 1, 0.36, 1);
const EXIT = Easing.bezier(0.4, 0, 1, 1);
const MOVE = Easing.bezier(0.2, 0, 0, 1);

export const EASING = {
  /** Decelerate into place. */
  enter: ENTER,
  /** Accelerate away. */
  exit: EXIT,
  /** Steady, controlled travel. */
  move: MOVE,

  // Older aliases.
  out: ENTER,
  in: EXIT,
  inOut: MOVE,
} as const;

/** Distances and one-off timings from the motion recipes. */
export const MOTION = {
  /** Page navigation travels 16px horizontally. */
  pageOffset: 16,
  /** Sheets rise 24px; dialogs 20px. */
  sheetOffset: 24,
  dialogOffset: 20,
  /** Amounts crossfade with a 6px vertical shift. */
  amountOffset: 6,
  /** Backdrop follows the dialog, but fades faster. */
  backdrop: 120,
  toastEnter: 180,
  toastVisible: 2200,
  toastExit: 160,
  mascot: 320,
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
