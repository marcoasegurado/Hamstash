import { Sparkle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { FilterPills } from '@/components/history/filter-pills';
import { ReportsIcon } from '@/components/history/reports-icon';
import { Coin } from '@/components/ui/coin';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { HistoryFilter } from '@/lib/transaction-groups';
import { colors, fonts, layout, radii } from '@/theme';

type HistoryHeaderProps = {
  filter: HistoryFilter;
  onChangeFilter: (filter: HistoryFilter) => void;
  onPressReports: () => void;
};

/**
 * Purple History header (Figma node 31:3). Search is deferred to v2, so the
 * Reports button from frame 47:1344 takes the free header slot.
 */
export function HistoryHeader({
  filter,
  onChangeFilter,
  onPressReports,
}: HistoryHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { height: insets.top + 136 }]}>
      <View style={styles.wave} pointerEvents="none">
        <PurpleWave />
      </View>

      <View style={styles.decorations} pointerEvents="none">
        <Coin size={26} top={10} left={24} />
        <Coin size={28} top={54} left={212} />
        <Coin size={26} top={106} left={298} />

        <Sparkle size={14} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
        <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
      </View>

      <Text style={[styles.title, { top: insets.top + 24 }]} numberOfLines={1}>
        History
      </Text>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Open reports"
        hitSlop={6}
        onPress={onPressReports}
        activeScale={0.94}
        style={[styles.reportsButton, { top: insets.top + 26 }]}>
        <ReportsIcon size={20} />
      </PressableScale>

      <View style={[styles.filters, { top: insets.top + 80 }]}>
        <FilterPills value={filter} onChange={onChangeFilter} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  wave: {
    position: 'absolute',
    top: 0,
    left: -30,
    right: -30,
    height: 218,
  },
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sparkleOne: {
    position: 'absolute',
    top: 20,
    left: 96,
  },
  sparkleTwo: {
    position: 'absolute',
    top: 22,
    left: 264,
  },
  sparkleThree: {
    position: 'absolute',
    top: 70,
    left: 150,
  },
  title: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding + 48,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
  },
  reportsButton: {
    position: 'absolute',
    right: layout.screenPadding,
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.whiteGhost,
  },
  filters: {
    position: 'absolute',
    left: layout.screenPadding,
  },
});
