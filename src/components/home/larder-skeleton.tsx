import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

const SEED_PLACEHOLDERS = Array.from({ length: 40 }, (_, index) => index);

/** Paper-coloured placeholder for Home v3 while the allowance loads. */
export function LarderSkeleton() {
  return (
    <View>
      <View style={styles.slab}>
        <View style={[styles.block, styles.date]} />
        <View style={[styles.block, styles.stamp]} />

        <View style={styles.body}>
          <View style={styles.ladder}>
            {Array.from({ length: 5 }, (_, index) => (
              <View key={index} style={styles.dayBlock} />
            ))}
          </View>

          <View style={styles.main}>
            <View style={[styles.block, styles.label]} />
            <View style={[styles.block, styles.hero]} />
            <View style={styles.rule} />
            <View style={[styles.block, styles.percent]} />

            <View style={styles.seedGrid}>
              {SEED_PLACEHOLDERS.map((index) => (
                <View key={index} style={styles.seedCell}>
                  <View style={styles.seed} />
                </View>
              ))}
            </View>

            <View style={[styles.block, styles.pace]} />
            <View style={[styles.block, styles.note]} />
          </View>
        </View>
      </View>

      <View style={styles.summary}>
        <View style={[styles.block, styles.summaryAmount]} />
        <View style={[styles.block, styles.summaryAmount]} />
      </View>

      <View style={styles.rows}>
        {Array.from({ length: 3 }, (_, index) => (
          <View key={index} style={styles.row}>
            <View style={[styles.block, styles.rowTitle]} />
            <View style={[styles.block, styles.rowAmount]} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slab: {
    backgroundColor: colors.hay,
    paddingTop: 54,
    paddingHorizontal: 14,
    paddingBottom: 20,
  },
  block: {
    backgroundColor: colors.inkWash,
  },
  date: {
    position: 'absolute',
    left: 66,
    top: 54,
    width: 62,
    height: 10,
  },
  stamp: {
    position: 'absolute',
    right: 16,
    top: 44,
    width: 92,
    height: 28,
  },
  body: {
    flexDirection: 'row',
    gap: 12,
  },
  ladder: {
    width: 40,
    gap: 6,
  },
  dayBlock: {
    width: 40,
    height: 66,
    borderWidth: 1.2,
    borderColor: colors.inkLine,
  },
  main: {
    flex: 1,
  },
  label: {
    width: 86,
    height: 10,
    marginTop: 6,
  },
  hero: {
    width: '78%',
    height: 64,
    marginTop: 10,
  },
  rule: {
    height: 1,
    backgroundColor: colors.inkLine,
    marginTop: 14,
  },
  percent: {
    width: '60%',
    height: 10,
    marginTop: 10,
  },
  seedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  seedCell: {
    width: '12.5%',
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seed: {
    width: 24,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.inkWash,
  },
  pace: {
    width: 120,
    height: 22,
    marginTop: 18,
  },
  note: {
    width: '46%',
    height: 34,
    marginTop: 8,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
  },
  summaryAmount: {
    width: 120,
    height: 34,
  },
  rows: {
    paddingHorizontal: 20,
    gap: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowTitle: {
    width: '55%',
    height: 14,
  },
  rowAmount: {
    width: 70,
    height: 14,
  },
});
