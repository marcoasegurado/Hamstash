/** Design tokens from AGENTS.md section 4. Never hardcode hex values in screens. */
export const colors = {
  primary: '#7C3AED',
  primaryDark: '#4C1D95',
  primarySoft: '#8B5CF6',
  primaryLighter: '#A78BFA',
  /** "Last month" bars in the Reports comparison card. */
  primaryPale: '#C4B5FD',

  text: '#1F1147',
  textMuted: '#6B6490',
  placeholder: '#9A90C4',

  background: '#F5F3FF',
  inputBg: '#F5F3FF',
  border: '#DDD6FE',
  pill: '#EDE9FE',
  white: '#FFFFFF',
  whiteSoft: 'rgba(255, 255, 255, 0.8)',
  whiteMuted: 'rgba(255, 255, 255, 0.6)',
  whiteGhost: 'rgba(255, 255, 255, 0.2)',
  overlay: 'rgba(31, 17, 71, 0.45)',
  /** Dim layer behind bottom sheets (Figma edit sheet). */
  overlayStrong: 'rgba(31, 17, 71, 0.55)',
  /** Drag handle on bottom sheets. */
  handle: '#D6D0EE',

  waveLight: '#BFA8FF',
  waveStroke: '#D7C8FF',
  waveDeep: '#5B21B6',

  expense: '#E11D48',
  expenseTint: '#FFE4E6',
  income: '#16A34A',
  incomeTint: '#DCFCE7',

  coin: '#FBBF24',
  coinDark: '#F59E0B',
  coinText: '#B45309',
  /** Tint behind the "allowance running low" warning. */
  coinTint: '#FEF3C7',

  hamsterFur: '#F9C784',
  hamsterPawOutline: '#E09A4A',
  hamsterPink: '#F9A8D4',
  hamsterPinkDark: '#F472B6',

  // Mascot / Avatar badge (Figma node 25:281)
  hamsterFace: '#F9BD6D',
  hamsterEar: '#F4B25C',
  hamsterMuzzle: '#FFF0D7',
  hamsterInner: '#F7A9B8',
  hamsterNose: '#D96E72',
  hamsterOutline: '#6B3324',
  hamsterEye: '#4B2357',

  // Full-cheek mascot used by the Reports empty/error states (node 52:110).
  mascotFur: '#F6B65C',
  mascotInk: '#1F1B3B',
} as const;

export type ColorToken = keyof typeof colors;
