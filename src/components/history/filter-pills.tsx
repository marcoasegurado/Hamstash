import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import type { HistoryFilter } from '@/lib/transaction-groups';
import { colors, fonts } from '@/theme';

const FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'ALL' },
  { value: 'expense', label: 'EXPENSES' },
  { value: 'income', label: 'INCOME' },
];

type FilterPillsProps = {
  value: HistoryFilter;
  counts: Record<HistoryFilter, number>;
  onChange: (filter: HistoryFilter) => void;
};

/** The three ruled ledger tabs with their entry counts (Figma node 110:357). */
export function FilterPills({ value, counts, onChange }: FilterPillsProps) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {FILTERS.map((filter) => {
        const isActive = filter.value === value;
        const count = String(counts[filter.value] ?? 0).padStart(2, '0');

        return (
          <PressableScale
            key={filter.value}
            accessibilityRole="tab"
            accessibilityLabel={`${filter.label}, ${counts[filter.value] ?? 0} entries`}
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(filter.value)}
            activeScale={0.96}
            activeOpacity={0.8}
            style={styles.tab}>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {`${filter.label}  ${count}`}
            </Text>
            {isActive ? <View style={styles.activeRule} /> : null}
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
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  tab: {
    position: 'relative',
    paddingTop: 7,
    paddingBottom: 9,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.inkMuted,
  },
  labelActive: {
    color: colors.ink,
  },
  activeRule: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 2,
    height: 3,
    backgroundColor: colors.ink,
  },
});
