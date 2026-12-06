import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Perforation } from '@/components/larder/perforation';
import { Stamp } from '@/components/larder/stamp';
import { colors, fonts } from '@/theme';

type CategoriesHeaderProps = {
  defaultCount: number;
  customCount: number;
  /** e.g. "December 2026" — the month the spend column covers. */
  monthLabel: string;
};

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

function Count({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.countGroup}>
      <Text
        style={styles.countNumber}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}>
        {twoDigits(value)}
      </Text>
      <Text style={styles.countLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/** Sage shelf-index header for Categories (Figma node 113:371). */
export function CategoriesHeader({
  defaultCount,
  customCount,
  monthLabel,
}: CategoriesHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <Text style={styles.eyebrow} numberOfLines={1}>
            THE LARDER  /  SHELF INDEX
          </Text>
          <Stamp label={`INDEX ${twoDigits(defaultCount + customCount)}`} compact />
        </View>

        <Text
          style={styles.title}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.72}>
          Categories
        </Text>

        <Text style={styles.subtitle} numberOfLines={1}>
          {monthLabel.toUpperCase()}  ·  MONTHLY SPEND
        </Text>

        <View style={styles.counts}>
          <View style={styles.firstCount}>
            <Count value={defaultCount} label="DEFAULT" />
          </View>
          <View style={styles.countRule} />
          <View style={styles.lastCount}>
            <Count value={customCount} label="CUSTOM" />
          </View>
        </View>
      </View>

      <View style={styles.perforation} pointerEvents="none">
        <Perforation />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.sage,
  },
  inner: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  eyebrow: {
    flex: 1,
    minWidth: 0,
    marginTop: 2,
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.05,
    color: colors.ink,
  },
  title: {
    marginTop: 3,
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 45,
    letterSpacing: -0.76,
    color: colors.ink,
  },
  subtitle: {
    marginTop: 3,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.45,
    color: colors.ink,
  },
  counts: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  countGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  firstCount: {
    width: 160,
  },
  lastCount: {
    flex: 1,
    minWidth: 0,
    marginLeft: 21,
  },
  countNumber: {
    width: 50,
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  countLabel: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  countRule: {
    width: 1,
    height: 32,
    backgroundColor: colors.ink,
  },
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
});
