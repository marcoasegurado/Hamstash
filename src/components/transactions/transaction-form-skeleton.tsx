import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { colors, layout, radii, shadows, spacing } from '@/theme';

/** Loading state for the Add transaction form (Figma node 27:2). */
export function TransactionFormSkeleton() {
  return (
    <View style={styles.content} accessible accessibilityLabel="Loading transaction">
      <Skeleton height={52} radius={radii.pill} />

      <View style={styles.amountCard}>
        <Skeleton width={72} height={11} delay={40} />
        <Skeleton width={172} height={44} radius={14} delay={80} />
      </View>

      <View style={styles.section}>
        <Skeleton width={74} height={12} delay={120} />
        <CategoryChipsSkeleton />
      </View>

      <View style={styles.section}>
        <Skeleton width={38} height={11} delay={200} />
        <Skeleton height={layout.inputHeight} radius={radii.md} delay={240} />
      </View>

      <View style={styles.section}>
        <Skeleton width={38} height={11} delay={280} />
        <Skeleton height={layout.inputHeight} radius={radii.md} delay={320} />
      </View>

      <Skeleton height={layout.inputHeight} radius={radii.md} delay={360} />
    </View>
  );
}

/** The chip row used while categories are still loading. */
export function CategoryChipsSkeleton() {
  const widths = [86, 104, 78, 112, 90, 68];

  return (
    <View style={styles.chips}>
      {widths.map((width, index) => (
        <Skeleton key={index} width={width} height={36} radius={radii.pill} delay={index * 50} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.micro,
    gap: spacing.lg - 2,
  },
  amountCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  section: {
    gap: spacing.tight,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
