import { colors } from '@/theme';

export type CategoryColor = {
  name: string;
  /** Accent used for the icon. */
  color: string;
  /** Light background behind the icon. */
  tint: string;
};

/**
 * Colours offered in the category form. The tints match the Figma category
 * cards; custom colours from older data fall back to `tintForColor`.
 */
export const CATEGORY_COLORS: CategoryColor[] = [
  { name: 'Orange', color: '#EA580C', tint: '#FFEDD5' },
  { name: 'Blue', color: '#2563EB', tint: '#DBEAFE' },
  { name: 'Pink', color: '#DB2777', tint: '#FCE7F3' },
  { name: 'Cyan', color: '#0891B2', tint: '#CFFAFE' },
  { name: 'Purple', color: '#7C3AED', tint: '#F3E8FF' },
  { name: 'Green', color: '#16A34A', tint: '#DCFCE7' },
  { name: 'Slate', color: '#6B6490', tint: '#F1F5F9' },
  { name: 'Amber', color: '#D97706', tint: '#FEF3C7' },
  { name: 'Red', color: '#E11D48', tint: '#FFE4E6' },
  { name: 'Teal', color: '#0D9488', tint: '#CCFBF1' },
  { name: 'Indigo', color: '#4F46E5', tint: '#E0E7FF' },
  { name: 'Lime', color: '#65A30D', tint: '#ECFCCB' },
] as const;

export const DEFAULT_CATEGORY_COLOR = CATEGORY_COLORS[0]?.color ?? colors.primary;

function parseHex(color: string): [number, number, number] | null {
  const match = /^#([0-9a-fA-F]{6})$/.exec(color.trim());
  if (!match || !match[1]) return null;

  const value = match[1];
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function toHex(channel: number): string {
  return Math.round(channel).toString(16).padStart(2, '0').toUpperCase();
}

/** Light background for a category's icon circle. */
export function tintForColor(color: string): string {
  const match = CATEGORY_COLORS.find(
    (option) => option.color.toLowerCase() === color.toLowerCase(),
  );
  if (match) return match.tint;

  const rgb = parseHex(color);
  if (!rgb) return colors.pill;

  // Mix 12% of the accent with white so any stored colour gets a soft tint.
  const mixed = rgb.map((channel) => channel * 0.12 + 255 * 0.88);
  return `#${toHex(mixed[0] ?? 255)}${toHex(mixed[1] ?? 255)}${toHex(mixed[2] ?? 255)}`;
}

/** Accent for a stored colour that is not in the palette. */
export function accentForColor(color: string): string {
  return parseHex(color) ? color : DEFAULT_CATEGORY_COLOR;
}
