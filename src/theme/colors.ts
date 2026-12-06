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

  // ── The Larder (v3 identity, Figma node 105:280) ──────────────────────────
  /** Cream paper behind every v3 screen. */
  paper: '#F3ECDA',
  /** Dark green ink used for type, rules and the bottom nav. */
  ink: '#26332B',
  inkSoft: 'rgba(38, 51, 43, 0.75)',
  inkMuted: 'rgba(38, 51, 43, 0.65)',
  inkFaint: 'rgba(38, 51, 43, 0.45)',
  /** Ledger rule lines on the paper. */
  rule: 'rgba(38, 51, 43, 0.14)',
  ruleStrong: 'rgba(38, 51, 43, 0.32)',
  /** Hairline rules inside the History ledger (Figma node 110:345). */
  ledgerRule: '#D8CEB8',
  /** Thin page margins down the left and right of the ledger. */
  ledgerMargin: '#E6DDC9',
  /** Mood slabs, from most healthy to most strained. */
  sage: '#D9E4D3',
  hay: '#E9E2C4',
  apricot: '#F2D8B2',
  clay: '#E6C9BC',
  /** Only ever used for money out. */
  moneyOut: '#B5523B',
  seedGold: '#EBB878',
  /** Deep moss for the v3 auth action and links (Figma node 121:544). */
  moss: '#355342',
  /** Muted glyph inks on the v3 shelf index (Figma node 113:371). */
  glyphFood: '#B8651C',
  glyphTransport: '#3F6B73',
  glyphSchool: '#C4694F',
  glyphLoad: '#2F7A62',
  glyphShopping: '#7A7A2F',
  glyphFun: '#8A6A2F',
  glyphOthers: '#6E7A70',
  glyphCustom: '#8A6A2F',
  glyphEdit: '#3F5D4A',
  glyphDelete: '#C4694F',

  // Paper / ink washes for v3 chrome that sits on top of the tokens above.
  /** Cream at 80%, for secondary text on dark ink. */
  paperSoft: 'rgba(243, 236, 218, 0.8)',
  /** Cream at 55%, for inactive nav items. */
  paperMuted: 'rgba(243, 236, 218, 0.55)',
  /** Ink at 10%, for skeleton fills. */
  inkWash: 'rgba(38, 51, 43, 0.10)',
  /** Ink at 18%, for skeleton outlines. */
  inkLine: 'rgba(38, 51, 43, 0.18)',
} as const;

export type ColorToken = keyof typeof colors;
