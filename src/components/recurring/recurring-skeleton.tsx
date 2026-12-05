import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { layout, radii, spacing } from '@/theme';

/** Loading state for the Recurring screen. */
export function RecurringSkeleton() {
  return (
    <View style={styles.content} accessible accessibilityLabel="Loading recurring transactions">
      <Skeleton width={62} height={12} />
      <Skeleton height={72} radius={radii.row} delay={40} />
      <Skeleton height={72} radius={radii.row} delay={80} />
      <Skeleton height={72} radius={radii.row} delay={120} />
      <Skeleton height={52} radius={radii.md} delay={160} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    gap: spacing.tight,
  },
});
