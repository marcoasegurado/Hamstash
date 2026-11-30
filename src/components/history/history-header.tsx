import { Sparkle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { FilterPills } from '@/components/history/filter-pills';
import type { HistoryFilter } from '@/lib/transaction-groups';
import { colors, fonts, layout } from '@/theme';

type CoinProps = {
  size: number;
  top: number;
  left: number;
};

function Coin({ size, top, left }: CoinProps) {
  return (
    <View
      style={[
        styles.coin,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          top,
          left,
        },
      ]}>
      <Text style={[styles.coinText, { fontSize: size >= 28 ? 14 : 13 }]}>₱</Text>
    </View>
  );
}

type HistoryHeaderProps = {
  filter: HistoryFilter;
  onChangeFilter: (filter: HistoryFilter) => void;
};

/** Purple History header (Figma node 31:3). Search is deferred to v2. */
export function HistoryHeader({ filter, onChangeFilter }: HistoryHeaderProps) {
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
  coin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coin,
    borderWidth: 2,
    borderColor: colors.coinDark,
  },
  coinText: {
    fontFamily: fonts.bold,
    color: colors.coinText,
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
    right: layout.screenPadding,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
  },
  filters: {
    position: 'absolute',
    left: layout.screenPadding,
  },
});
