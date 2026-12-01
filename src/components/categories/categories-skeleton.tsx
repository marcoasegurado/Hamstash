import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { colors, layout, radii, spacing } from '@/theme';

/** Loading state for Categories: section headers, card grid and rows. */
export function CategoriesSkeleton() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - layout.screenPadding * 2 - spacing.tight) / 2;

  return (
    <View style={styles.content} accessible accessibilityLabel="Loading your categories">
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Skeleton width={118} height={12} />
          <Skeleton width={68} height={10} delay={40} />
        </View>

        <View style={styles.grid}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <View key={index} style={[styles.card, { width: cardWidth }]}>
              <Skeleton width={40} height={40} radius={14} delay={index * 50} />
              <Skeleton width="52%" height={11} delay={index * 50 + 30} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Skeleton width={92} height={12} delay={80} />
          <Skeleton width={58} height={10} delay={120} />
        </View>

        <View style={styles.rows}>
          {[0, 1].map((index) => (
            <View key={index} style={styles.row}>
              <Skeleton width={44} height={44} radius={14} delay={index * 60 + 160} />
              <View style={styles.rowTexts}>
                <Skeleton width="58%" height={12} delay={index * 60 + 200} />
                <Skeleton width="30%" height={10} delay={index * 60 + 240} />
              </View>
              <Skeleton width={34} height={34} radius={10} delay={index * 60 + 280} />
              <Skeleton width={34} height={34} radius={10} delay={index * 60 + 320} />
            </View>
          ))}
        </View>
      </View>

      <Skeleton height={52} radius={radii.md} delay={280} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.tight,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.tight,
  },
  card: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  rows: {
    gap: spacing.tight,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  rowTexts: {
    flex: 1,
    gap: spacing.sm,
  },
});
