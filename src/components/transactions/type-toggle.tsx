import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';
import type { TransactionType } from '@/types/models';

type TypeToggleProps = {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
};

const SEGMENTS = [
  { type: 'expense', sign: '−', label: 'MONEY OUT' },
  { type: 'income', sign: '+', label: 'MONEY IN' },
] as const;

/** Money out / money in slip tabs (Figma node 116:408–413). */
export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <View style={styles.container}>
      {SEGMENTS.map((segment) => {
        const isSelected = value === segment.type;
        const selectedStyle =
          segment.type === 'expense' ? styles.selectedOut : styles.selectedIn;

        return (
          <PressableScale
            key={segment.type}
            accessibilityRole="tab"
            accessibilityLabel={segment.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(segment.type)}
            activeScale={0.98}
            activeOpacity={0.85}
            style={[styles.segment, isSelected && selectedStyle]}>
            <Text style={[styles.sign, isSelected && styles.labelSelected]}>
              {segment.sign}
            </Text>
            <Text style={[styles.label, isSelected && styles.labelSelected]}>
              {segment.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 246,
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    width: 119,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  selectedOut: {
    backgroundColor: colors.moneyOut,
    borderColor: colors.moneyOut,
  },
  selectedIn: {
    backgroundColor: colors.moss,
    borderColor: colors.moss,
  },
  sign: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.35,
    color: colors.ink,
  },
  labelSelected: {
    color: colors.paper,
  },
});
