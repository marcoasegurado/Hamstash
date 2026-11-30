import { Pressable, StyleSheet, Text, View } from 'react-native';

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
          <Pressable
            key={filter.value}
            accessibilityRole="tab"
            accessibilityLabel={filter.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(filter.value)}
            style={({ pressed }) => [
              styles.pill,
              isActive ? styles.active : styles.idle,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.label, isActive ? styles.activeLabel : styles.idleLabel]}>
              {filter.label}
            </Text>
          </Pressable>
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
  pressed: {
    opacity: 0.75,
  },
});
