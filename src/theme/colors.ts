/** Design tokens from AGENTS.md section 4. Never hardcode hex values in screens. */
export const colors = {
  primary: '#7C3AED',
  primaryDark: '#4C1D95',
  primarySoft: '#8B5CF6',
  primaryLighter: '#A78BFA',

  text: '#1F1147',
  textMuted: '#6B6490',
  placeholder: '#9A90C4',

  background: '#F5F3FF',
  inputBg: '#F5F3FF',
  border: '#DDD6FE',
  pill: '#EDE9FE',
  white: '#FFFFFF',

  expense: '#E11D48',
  expenseTint: '#FFE4E6',
  income: '#16A34A',
  incomeTint: '#DCFCE7',

  coin: '#FBBF24',
  coinDark: '#F59E0B',
  coinText: '#B45309',

  hamsterFur: '#F9C784',
  hamsterPawOutline: '#E09A4A',
  hamsterPink: '#F9A8D4',
  hamsterPinkDark: '#F472B6',
} as const;

export type ColorToken = keyof typeof colors;
