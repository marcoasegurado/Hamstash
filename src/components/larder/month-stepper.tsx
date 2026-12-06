import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';

type MonthStepperProps = {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
};

/** Paper month navigator with ledger-style chevrons (Figma node 110:353). */
export function MonthStepper({ label, onPrevious, onNext }: MonthStepperProps) {
  return (
    <View style={styles.row}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        hitSlop={8}
        onPress={onPrevious}
        activeScale={0.94}
        style={styles.button}>
        <Text style={styles.chevron}>‹</Text>
      </PressableScale>

      <Text style={styles.label} accessibilityRole="header" numberOfLines={1}>
        {label.toUpperCase()}
      </Text>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Next month"
        hitSlop={8}
        onPress={onNext}
        activeScale={0.94}
        style={styles.button}>
        <Text style={styles.chevron}>›</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
  },
  button: {
    width: 30,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 30,
    lineHeight: 34,
    color: colors.ink,
  },
  label: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.displaySemiBold,
    fontSize: 17,
    lineHeight: 21,
    letterSpacing: 0.3,
    color: colors.ink,
  },
});
