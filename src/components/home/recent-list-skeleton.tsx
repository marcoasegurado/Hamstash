import { StyleSheet, View } from 'react-native';

import { TransactionRowSkeleton } from '@/components/history/transaction-row-skeleton';
import { spacing } from '@/theme';

/** Three placeholder rows for Home's "Recent transactions" while it loads. */
export function RecentListSkeleton() {
  return (
    <View
      style={styles.list}
      accessible
      accessibilityLabel="Loading recent transactions">
      <TransactionRowSkeleton delay={0} />
      <TransactionRowSkeleton delay={90} />
      <TransactionRowSkeleton delay={180} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.tight,
  },
});
