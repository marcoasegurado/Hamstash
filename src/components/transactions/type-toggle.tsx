import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, shadows, spacing } from '@/theme';
import type { TransactionType } from '@/types/models';

type TypeToggleProps = {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
};

const SEGMENTS = [
  { type: 'expense', label: 'Expense', icon: ArrowUpRight },
  { type: 'income', label: 'Income', icon: ArrowDownLeft },
] as const;

/** Expense / Income segmented control (Figma node 27:14). */
export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <View style={styles.container}>
      {SEGMENTS.map((segment) => {
        const isSelected = value === segment.type;
        const Icon = segment.icon;

        return (
          <PressableScale
            key={segment.type}
            accessibilityRole="tab"
            accessibilityLabel={segment.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(segment.type)}
            activeScale={0.97}
            activeOpacity={0.9}
            style={[styles.segment, isSelected && styles.segmentSelected]}>
            <Icon
              size={18}
              color={isSelected ? colors.white : colors.textMuted}
              strokeWidth={2}
            />
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{segment.label}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.xs,
    gap: spacing.xs,
    backgroundColor: colors.white,
    borderRadius: radii.pill,
    ...shadows.cardSoft,
  },
  segment: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.md,
  },
  segmentSelected: {
    backgroundColor: colors.primary,
    ...shadows.segment,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textMuted,
  },
  labelSelected: {
    color: colors.white,
  },
});
