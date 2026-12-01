import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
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
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        hitSlop={6}
        onPress={onPrevious}
        activeScale={0.94}
        style={styles.button}>
        <ChevronLeft size={18} color={colors.primaryDark} strokeWidth={2.25} />
      </PressableScale>

      <Text style={styles.label} accessibilityRole="header">
        {label}
      </Text>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Next month"
        hitSlop={6}
        onPress={onNext}
        activeScale={0.94}
        style={styles.button}>
        <ChevronRight size={18} color={colors.primaryDark} strokeWidth={2.25} />
      </PressableScale>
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
});
