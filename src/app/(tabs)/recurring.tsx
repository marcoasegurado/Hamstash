import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronsLeft, Plus, Repeat2 } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecurringEditSheet } from '@/components/recurring/recurring-edit-sheet';
import { RecurringHeader } from '@/components/recurring/recurring-header';
import { RecurringSkeleton } from '@/components/recurring/recurring-skeleton';
import { SwipeableRecurringRow } from '@/components/recurring/swipeable-recurring-row';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { PageTransition } from '@/components/ui/page-transition';
import { Button } from '@/components/ui/button';
import { OfflinePill } from '@/components/ui/offline-pill';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useAppResume } from '@/hooks/use-app-resume';
import { useCategories } from '@/hooks/use-categories';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import {
  useRecurringTransactions,
  type RecurringInput,
} from '@/hooks/use-recurring-transactions';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';
import type { Category, RecurringTransaction } from '@/types/models';

export default function RecurringScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { categories, refresh: refreshCategories } = useCategories();
  const {
    items,
    isLoading,
    isSaving,
    isOffline,
    error,
    updateRecurring,
    setActive,
    deleteRecurring,
    refetch,
    refresh,
  } = useRecurringTransactions();

  const [selected, setSelected] = useState<RecurringTransaction | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  const active = useMemo(() => items.filter((item) => item.active), [items]);
  const paused = useMemo(() => items.filter((item) => !item.active), [items]);

  const rowIndexById = useMemo(() => {
    const indexes = new Map<string, number>();
    [...active, ...paused].forEach((item, index) => indexes.set(item.id, index));
    return indexes;
  }, [active, paused]);

  useDataRefresh(() => {
    void refetch();
    void refreshCategories();
  });

  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void refresh();
      void refreshCategories();
    }, [refresh, refreshCategories]),
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([refetch(), refreshCategories()]);
  }, [refetch, refreshCategories]);

  useAppResume(() => {
    void refreshAll();
  });

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshAll();
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshAll]);

  function openEdit(item: RecurringTransaction) {
    setSelected(item);
  }

  function confirmDelete(item: RecurringTransaction, swipeable: SwipeableMethods) {
    const title = item.note?.trim() || 'this recurring transaction';
    Alert.alert(
      'Delete recurring transaction?',
      `Future “${title}” transactions will stop. Transactions already saved stay in your history.`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => swipeable.close() },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void deleteRecurring(item.id).then((result) => {
              if (result.error) {
                setRowError(result.error);
                swipeable.close();
              }
            });
          },
        },
      ],
      { cancelable: true, onDismiss: () => swipeable.close() },
    );
  }

  async function handleToggle(item: RecurringTransaction, next: boolean) {
    setRowError(null);
    const result = await setActive(item.id, next);
    if (result.error) setRowError(result.error);
  }

  async function handleSave(id: string, input: RecurringInput) {
    setRowError(null);
    return updateRecurring(id, input);
  }

  async function handleSheetDelete(id: string) {
    setRowError(null);
    return deleteRecurring(id);
  }

  function renderSection(
    title: string,
    countLabel: string,
    sectionItems: RecurringTransaction[],
  ) {
    if (sectionItems.length === 0) return null;

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionCount}>{countLabel}</Text>
        </View>

        <View style={styles.rows}>
          {sectionItems.map((item) => (
            <AnimatedListItem key={item.id} index={rowIndexById.get(item.id) ?? 0}>
              <SwipeableRecurringRow
                item={item}
                category={
                  item.category_id ? (categoryById.get(item.category_id) ?? null) : null
                }
                onPress={() => openEdit(item)}
                onToggle={(next) => {
                  void handleToggle(item, next);
                }}
                onDelete={(swipeable) => confirmDelete(item, swipeable)}
                isSaving={isSaving}
              />
            </AnimatedListItem>
          ))}
        </View>
      </View>
    );
  }

  return (
    <PageTransition style={styles.root}>
      <RecurringHeader onBack={() => router.navigate('/settings')} />

      <View style={[styles.sheet, { marginTop: insets.top + 136 }]}>
        {isLoading && items.length === 0 ? (
          <RecurringSkeleton />
        ) : error && items.length === 0 ? (
          <View style={styles.state}>
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>Recurring didn’t load</Text>
              <Text style={styles.errorText}>{error}</Text>
              <Button
                label="Try again"
                onPress={() => {
                  void refetch();
                }}
              />
            </View>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }>
            {isOffline ? <OfflinePill /> : null}

            {rowError ?? error ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{rowError ?? error}</Text>
              </View>
            ) : null}

            {items.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Repeat2 size={26} color={colors.primary} strokeWidth={2} />
                </View>
                <Text style={styles.emptyTitle}>No recurring transactions yet</Text>
                <Text style={styles.emptyText}>
                  Set up a repeating expense or income and it will add itself here.
                </Text>
              </View>
            ) : (
              <>
                {renderSection('Active', `${active.length} active`, active)}
                {renderSection('Paused', `${paused.length} paused`, paused)}
              </>
            )}

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Add recurring transaction"
              onPress={() =>
                router.push({ pathname: '/add-transaction', params: { repeat: 'weekly' } })
              }
              activeScale={0.99}
              style={styles.addButton}>
              <Plus size={18} color={colors.primary} strokeWidth={2.25} />
              <Text style={styles.addLabel}>Add recurring</Text>
            </PressableScale>

            {items.length > 0 ? (
              <View style={styles.hintRow}>
                <ChevronsLeft size={14} color={colors.placeholder} strokeWidth={2} />
                <Text style={styles.hintText}>Swipe left to delete · tap to edit</Text>
              </View>
            ) : null}
          </ScrollView>
        )}
      </View>

      <RecurringEditSheet
        visible={selected !== null}
        item={selected}
        categories={categories}
        isSaving={isSaving}
        onClose={() => setSelected(null)}
        onSave={handleSave}
        onDelete={handleSheetDelete}
      />
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    ...shadows.sheet,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.tight,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  sectionCount: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
  },
  rows: {
    gap: spacing.tight,
  },
  addButton: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.whiteMuted,
    borderWidth: 1.5,
    borderColor: colors.primaryLighter,
    borderStyle: 'dashed',
    borderRadius: radii.md,
  },
  addLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primary,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.micro,
  },
  hintText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.placeholder,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.tight,
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxl,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  emptyTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
  },
  banner: {
    padding: spacing.md,
    backgroundColor: colors.expenseTint,
    borderRadius: radii.md,
  },
  bannerText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  errorCard: {
    width: '100%',
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.pill,
  },
  errorTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
