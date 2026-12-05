import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { colors, radii, spacing } from '@/theme';

/** Loading state for Reports (Figma node 47:772). */
export function ReportSkeleton() {
  return (
    <View
      style={styles.content}
      accessible
      accessibilityLabel="Loading your report">
      <View style={styles.card}>
        <Skeleton width={150} height={16} delay={0} />

        <View style={styles.donutWrapper}>
          <Skeleton width={160} height={160} radius={80} delay={60} />
          <View style={styles.donutHole} />
        </View>

        {[0, 1, 2, 3].map((index) => (
          <View key={index} style={styles.legendRow}>
            <Skeleton width={10} height={10} radius={5} delay={120 + index * 40} />
            <Skeleton width={90} height={12} delay={140 + index * 40} />
            <View style={styles.spacer} />
            <Skeleton width={56} height={12} delay={160 + index * 40} />
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Skeleton width={190} height={16} delay={200} />

        {[0, 1].map((index) => (
          <View key={index} style={styles.compare}>
            <Skeleton width={70} height={12} delay={240 + index * 80} />
            <Skeleton width={140} height={20} delay={270 + index * 80} />
            <Skeleton width="100%" height={6} radius={3} delay={300 + index * 80} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    gap: spacing.lg - 2,
  },
  card: {
    gap: spacing.lg - 2,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.pill,
  },
  donutWrapper: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutHole: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: colors.white,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg - 2,
  },
  spacer: {
    flex: 1,
  },
  compare: {
    gap: spacing.sm,
  },
});
