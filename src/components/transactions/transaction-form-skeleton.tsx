import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { colors } from '@/theme';

/** Loading state for the entry slip (Figma node 116:399). */
export function TransactionFormSkeleton() {
  return (
    <View style={styles.content} accessible accessibilityLabel="Loading transaction">
      <View style={styles.toggleRow}>
        <Skeleton width={119} height={42} radius={0} color={colors.inkWash} />
        <Skeleton width={119} height={42} radius={0} delay={40} color={colors.inkWash} />
      </View>

      <View style={styles.section}>
        <Skeleton width={86} height={9} radius={0} delay={60} color={colors.inkWash} />
        <Skeleton width={152} height={54} radius={0} delay={80} color={colors.inkWash} />
        <Skeleton width="100%" height={1} radius={0} delay={90} color={colors.inkLine} />
      </View>

      <View style={styles.section}>
        <Skeleton width={68} height={10} radius={0} delay={120} color={colors.inkWash} />
        <Skeleton width="100%" height={1} radius={0} delay={130} color={colors.inkLine} />
        <CategoryChipsSkeleton />
      </View>

      <View style={styles.section}>
        <Skeleton width={36} height={9} radius={0} delay={200} color={colors.inkWash} />
        <Skeleton width={176} height={15} radius={0} delay={220} color={colors.inkWash} />
        <Skeleton width="100%" height={1} radius={0} delay={230} color={colors.inkLine} />
      </View>

      <View style={styles.section}>
        <Skeleton width={44} height={9} radius={0} delay={260} color={colors.inkWash} />
        <View style={styles.repeatRow}>
          <Skeleton width={54} height={16} radius={0} delay={280} color={colors.inkWash} />
          <Skeleton width={54} height={16} radius={0} delay={290} color={colors.inkWash} />
          <Skeleton width={62} height={16} radius={0} delay={300} color={colors.inkWash} />
        </View>
      </View>

      <View style={styles.section}>
        <Skeleton width={108} height={9} radius={0} delay={320} color={colors.inkWash} />
        <Skeleton width={226} height={12} radius={0} delay={340} color={colors.inkWash} />
        <Skeleton width="100%" height={1} radius={0} delay={350} color={colors.inkLine} />
      </View>

      <Skeleton
        width={246}
        height={8}
        radius={0}
        delay={380}
        color={colors.inkWash}
        style={styles.meta}
      />
      <Skeleton
        width="100%"
        height={56}
        radius={0}
        delay={420}
        color={colors.inkWash}
        style={styles.button}
      />
    </View>
  );
}

/** The category grid used while categories are still loading. */
export function CategoryChipsSkeleton() {
  return (
    <View style={styles.chips}>
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton
          key={index}
          width="23.75%"
          height={31}
          radius={0}
          delay={index * 40}
          color={colors.inkWash}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  section: {
    marginTop: 20,
    gap: 7,
  },
  repeatRow: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
  },
  chips: {
    marginTop: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  meta: {
    marginTop: 40,
  },
  button: {
    marginTop: 28,
    marginBottom: 4,
  },
});
