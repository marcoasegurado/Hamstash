import { colors } from '@/theme';

/**
 * Muted shelf inks for the twelve category colours (Figma node 113:371). The
 * seven default labels land on the designer's exact hues; the rest reuse the
 * closest shelf ink so the colour picker still means something.
 */
const GLYPH_COLORS: Record<string, string> = {
  '#ea580c': colors.glyphFood,
  '#2563eb': colors.glyphTransport,
  '#db2777': colors.glyphSchool,
  '#0891b2': colors.glyphLoad,
  '#7c3aed': colors.glyphShopping,
  '#16a34a': colors.glyphFun,
  '#6b6490': colors.glyphOthers,
  '#d97706': colors.glyphCustom,
  '#e11d48': colors.glyphDelete,
  '#0d9488': colors.glyphLoad,
  '#4f46e5': colors.glyphEdit,
  '#65a30d': colors.glyphShopping,
};

/** The ink a category's glyph is drawn in on the shelf index and editor. */
export function glyphColorForCategory(color: string | null | undefined): string {
  return (color ? GLYPH_COLORS[color.toLowerCase()] : undefined) ?? colors.glyphCustom;
}
