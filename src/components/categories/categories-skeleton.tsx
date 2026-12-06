import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Perforation } from '@/components/larder/perforation';
import { Skeleton } from '@/components/ui/skeleton';
import { colors } from '@/theme';

function LedgerSkeletonLine() {
  return (
    <View style={styles.row}>
      <Skeleton width={14} height={8} radius={0} color={colors.inkWash} />
      <Skeleton width={20} height={20} radius={0} color={colors.inkWash} />
      <Skeleton width={118} height={11} radius={0} color={colors.inkWash} style={styles.name} />
      <Skeleton width={48} height={9} radius={0} color={colors.inkWash} />
    </View>
  );
}

/** Paper-and-sage placeholder for Categories v3 while the shelf loads. */
export function CategoriesSkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <View accessible accessibilityLabel="Loading your categories">
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.inner}>
          <View style={styles.topRow}>
            <Skeleton width={158} height={9} radius={0} color={colors.inkWash} />
            <Skeleton width={66} height={24} radius={0} color={colors.inkWash} />
          </View>

          <Skeleton
            width={205}
            height={38}
            radius={0}
            delay={40}
            color={colors.inkWash}
            style={styles.title}
          />
          <Skeleton
            width={168}
            height={8}
            radius={0}
            delay={50}
            color={colors.inkWash}
            style={styles.subtitle}
          />

          <View style={styles.counts}>
            <Skeleton width={32} height={24} radius={0} delay={60} color={colors.inkWash} />
            <Skeleton
              width={56}
              height={8}
              radius={0}
              delay={60}
              color={colors.inkWash}
              style={styles.countLabel}
            />
            <Skeleton width={1} height={32} radius={0} delay={60} color={colors.inkLine} style={styles.countRule} />
            <Skeleton width={32} height={24} radius={0} delay={70} color={colors.inkWash} />
            <Skeleton
              width={52}
              height={8}
              radius={0}
              delay={70}
              color={colors.inkWash}
              style={styles.countLabel}
            />
          </View>
        </View>

        <View style={styles.perforation} pointerEvents="none">
          <Perforation />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.sectionRow}>
          <Skeleton width={112} height={9} radius={0} delay={80} color={colors.inkWash} />
          <Skeleton width={38} height={8} radius={0} delay={80} color={colors.inkWash} />
        </View>
        <View style={styles.rule} />

        {[0, 1, 2, 3, 4, 5, 6].map((index) => (
          <LedgerSkeletonLine key={index} />
        ))}

        <View style={styles.customRow}>
          <Skeleton width={24} height={24} radius={0} delay={180} color={colors.inkWash} />
          <View style={styles.customTexts}>
            <Skeleton width={96} height={11} radius={0} delay={200} color={colors.inkWash} />
            <Skeleton width={132} height={8} radius={0} delay={220} color={colors.inkWash} />
          </View>
          <Skeleton width={34} height={32} radius={0} delay={240} color={colors.inkLine} />
          <Skeleton width={34} height={32} radius={0} delay={260} color={colors.inkLine} />
        </View>

        <Skeleton
          height={44}
          radius={0}
          delay={280}
          color={colors.inkWash}
          style={styles.addButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.sage,
  },
  inner: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    marginTop: 9,
  },
  subtitle: {
    marginTop: 10,
  },
  counts: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  countLabel: {
    marginLeft: 8,
  },
  countRule: {
    marginHorizontal: 16,
  },
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
  body: {
    paddingHorizontal: 20,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  rule: {
    height: 1,
    marginTop: 6,
    backgroundColor: colors.ink,
  },
  row: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  name: {
    flex: 1,
  },
  customRow: {
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.ledgerRule,
  },
  customTexts: {
    flex: 1,
    gap: 5,
  },
  addButton: {
    marginTop: 24,
  },
});
