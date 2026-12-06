import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Skeleton } from '@/components/ui/skeleton';
import { colors } from '@/theme';

function LedgerSkeletonLine() {
  return (
    <View style={styles.entry}>
      <Skeleton width={18} height={9} radius={0} style={styles.fill} />
      <View style={styles.entryTexts}>
        <Skeleton width={124} height={12} radius={0} style={styles.fill} />
        <Skeleton width={82} height={8} radius={0} style={styles.fill} />
      </View>
      <Skeleton width={58} height={9} radius={0} style={styles.fill} />
    </View>
  );
}

/** Paper-coloured placeholder for History v3 while the month loads. */
export function HistorySkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.page, { paddingTop: insets.top + 12 }]}
      accessible
      accessibilityLabel="Loading the ledger">
      <View style={styles.top}>
        <View style={styles.left}>
          <Skeleton width={142} height={9} radius={0} style={styles.fill} />
          <Skeleton width={186} height={34} radius={0} style={[styles.fill, styles.title]} />
        </View>
        <View style={styles.right}>
          <Skeleton width={64} height={22} radius={0} style={styles.fill} />
          <Skeleton width={50} height={9} radius={0} style={[styles.fill, styles.reports]} />
        </View>
      </View>

      <View style={styles.month}>
        <Skeleton width={16} height={24} radius={0} style={styles.fill} />
        <Skeleton width={148} height={14} radius={0} style={styles.fill} />
        <Skeleton width={16} height={24} radius={0} style={styles.fill} />
      </View>

      <View style={styles.filters}>
        <Skeleton width={40} height={9} radius={0} style={styles.fill} />
        <Skeleton width={62} height={9} radius={0} style={styles.fill} />
        <Skeleton width={54} height={9} radius={0} style={styles.fill} />
      </View>

      <View style={styles.totals}>
        <View style={styles.net}>
          <Skeleton width={80} height={8} radius={0} style={styles.fill} />
          <Skeleton width={166} height={36} radius={0} style={[styles.fill, styles.amount]} />
        </View>
        <View style={styles.side}>
          <Skeleton width={98} height={10} radius={0} style={styles.fill} />
          <Skeleton width={98} height={10} radius={0} style={styles.fill} />
        </View>
      </View>

      <View style={styles.tear} />

      <View style={styles.rows}>
        <Skeleton width={74} height={9} radius={0} style={styles.fill} />
        <LedgerSkeletonLine />
        <LedgerSkeletonLine />
        <Skeleton width={98} height={9} radius={0} style={[styles.fill, styles.day]} />
        <LedgerSkeletonLine />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  fill: {
    backgroundColor: colors.inkWash,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: {
    gap: 8,
  },
  title: {
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 14,
    marginTop: 7,
  },
  reports: {
    marginRight: 2,
  },
  month: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 7,
    paddingBottom: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 18,
    paddingBottom: 20,
  },
  net: {
    gap: 8,
  },
  amount: {
    marginTop: 2,
  },
  side: {
    gap: 12,
    marginRight: 2,
  },
  tear: {
    height: 10,
    borderTopWidth: 1,
    borderTopColor: colors.ledgerRule,
    marginTop: 4,
  },
  rows: {
    paddingTop: 16,
    gap: 10,
  },
  day: {
    marginTop: 7,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  entryTexts: {
    flex: 1,
    gap: 6,
    marginLeft: 10,
  },
});
