import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { colors, radii, spacing } from '@/theme';

type TransactionRowSkeletonProps = {
  delay?: number;
};

/** Loading version of one transaction card (Figma node 31:35). */
export function TransactionRowSkeleton({ delay = 0 }: TransactionRowSkeletonProps) {
  return (
    <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants">
      <Skeleton width={44} height={44} radius={14} delay={delay} />

      <View style={styles.texts}>
        <Skeleton width="58%" height={12} delay={delay + 60} />
        <Skeleton width="38%" height={10} delay={delay + 100} />
      </View>

      <Skeleton width={62} height={12} delay={delay + 140} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.lg - 2,
    paddingVertical: spacing.tight,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  texts: {
    flex: 1,
    gap: spacing.sm,
  },
});
