import { StyleSheet, View } from 'react-native';

import { accentForColor, tintForColor } from '@/lib/category-colors';
import { iconForCategory } from '@/lib/category-icons';

type CategoryIconProps = {
  icon: string | null;
  color: string;
  /**
   * `sm` is the 36px grid badge, `md` the 44px row badge, `report` the 40px
   * top-category badge, `picker` the 32px badge inside form fields.
   */
  size?: 'sm' | 'md' | 'report' | 'picker';
};

const SIZES = {
  sm: { box: 36, radius: 12, icon: 18 },
  md: { box: 44, radius: 14, icon: 22 },
  report: { box: 40, radius: 14, icon: 20 },
  picker: { box: 32, radius: 10, icon: 18 },
} as const;

export function CategoryIcon({ icon, color, size = 'sm' }: CategoryIconProps) {
  const Icon = iconForCategory(icon);
  const dimensions = SIZES[size];

  return (
    <View
      style={[
        styles.box,
        {
          width: dimensions.box,
          height: dimensions.box,
          borderRadius: dimensions.radius,
          backgroundColor: tintForColor(color),
        },
      ]}>
      <Icon size={dimensions.icon} color={accentForColor(color)} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
