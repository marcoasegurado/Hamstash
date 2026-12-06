import type { LarderMood } from '@/lib/larder';
import { colors } from '@/theme';

/** Mood slabs from Figma nodes 105:295, 105:571, 105:842 and 105:1112. */
export const MOOD_SLAB: Record<LarderMood, string> = {
  happy: colors.sage,
  calm: colors.hay,
  worried: colors.apricot,
  sad: colors.clay,
};
