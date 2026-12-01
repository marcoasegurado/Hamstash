import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import type { HistoryFilter } from '@/lib/transaction-groups';
import { colors, fonts, radii, spacing } from '@/theme';

const FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'expense', label: 'Expenses' },
  { value: 'income', label: 'Income' },
];

type FilterPillsProps = {
  value: HistoryFilter;
  onChange: (filter: HistoryFilter) => void;
};

/** All / Expenses / Income pills inside the purple header (Figma 31:15). */
export function FilterPills({ value, onChange }: FilterPillsProps) {
  return (
    <View style={styles.row}>
      {FILTERS.map((filter) => {
        const isActive = filter.value === value;

        return (
          <PressableScale
            key={filter.value}
            accessibilityRole="tab"
            accessibilityLabel={filter.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(filter.value)}
            activeScale={0.95}
            activeOpacity={0.8}
            style={[styles.pill, isActive ? styles.active : styles.idle]}>
            <Text style={[styles.label, isActive ? styles.activeLabel : styles.idleLabel]}>
              {filter.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: radii.pill,
  },
  active: {
    backgroundColor: colors.white,
  },
  idle: {
    backgroundColor: colors.whiteGhost,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
  activeLabel: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  idleLabel: {
    fontFamily: fonts.medium,
    color: colors.white,
  },
});
