import { View } from 'react-native';

import { glyphColorForCategory } from '@/lib/category-glyph';
import { iconForCategory } from '@/lib/category-icons';

type CategoryGlyphProps = {
  icon: string | null;
  color: string | null;
  size: number;
};

/** A category icon drawn as a bare line glyph, without the old tinted badge. */
export function CategoryGlyph({ icon, color, size }: CategoryGlyphProps) {
  const Icon = iconForCategory(icon);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size} color={glyphColorForCategory(color)} strokeWidth={2} />
    </View>
  );
}
