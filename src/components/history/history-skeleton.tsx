import { StyleSheet, View } from 'react-native';

import { TransactionRowSkeleton } from '@/components/history/transaction-row-skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { radii, layout, spacing } from '@/theme';

/** Loading state for the History screen: month pill, day groups and rows. */
export function HistorySkeleton() {
  return (
    <View style={styles.content} accessible accessibilityLabel="Loading your history">
      <View style={styles.monthRow}>
        <Skeleton width={36} height={36} radius={radii.row} delay={0} />
        <Skeleton width={128} height={16} delay={60} />
        <Skeleton width={36} height={36} radius={radii.row} delay={120} />
      </View>

      <View style={styles.group}>
        <View style={styles.groupHeader}>
          <Skeleton width={64} height={11} delay={120} />
          <Skeleton width={58} height={11} delay={160} />
        </View>
        <TransactionRowSkeleton delay={180} />
        <TransactionRowSkeleton delay={240} />
      </View>

      <View style={styles.group}>
        <View style={styles.groupHeader}>
          <Skeleton width={84} height={11} delay={220} />
          <Skeleton width={52} height={11} delay={260} />
        </View>
        <TransactionRowSkeleton delay={280} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg - 2,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  group: {
    gap: spacing.tight,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
