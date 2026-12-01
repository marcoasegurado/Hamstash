import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { colors, radii, shadows, spacing } from '@/theme';

/** Loading version of the Home allowance card (Figma node 4:21). */
export function AllowanceCardSkeleton() {
  return (
    <View style={styles.card} accessible accessibilityLabel="Loading your allowance">
      <View style={styles.row}>
        <Skeleton width={104} height={12} delay={0} />
        <Skeleton width={92} height={24} radius={radii.pill} delay={80} />
      </View>

      <Skeleton width={190} height={40} radius={12} delay={120} />

      <Skeleton height={12} radius={6} delay={160} />

      <View style={styles.row}>
        <Skeleton width={110} height={10} delay={200} />
        <Skeleton width={78} height={10} delay={240} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg + 2,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
