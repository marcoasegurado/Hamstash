import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, shadows } from '@/theme';

type MonthSelectorProps = {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
};

/** Month navigator above the list (Figma node 31:23). */
export function MonthSelector({ label, onPrevious, onNext }: MonthSelectorProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        hitSlop={6}
        onPress={onPrevious}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <ChevronLeft size={18} color={colors.primaryDark} strokeWidth={2.25} />
      </Pressable>

      <Text style={styles.label} accessibilityRole="header">
        {label}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next month"
        hitSlop={6}
        onPress={onNext}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <ChevronRight size={18} color={colors.primaryDark} strokeWidth={2.25} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: radii.row,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    ...shadows.cardSoft,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
});
