import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronsLeft, ReceiptText } from 'lucide-react-native';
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

import { HistoryHeader } from '@/components/history/history-header';
import { HistorySkeleton } from '@/components/history/history-skeleton';
import { MonthSelector } from '@/components/history/month-selector';
import { SwipeableTransactionRow } from '@/components/history/swipeable-transaction-row';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { Button } from '@/components/ui/button';
import { OfflinePill } from '@/components/ui/offline-pill';
import { useAppResume } from '@/hooks/use-app-resume';
import { useCategories } from '@/hooks/use-categories';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { useTransactionHistory } from '@/hooks/use-transaction-history';
import { formatDayGroup, formatMonthYear, parseDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import {
  filterTransactions,
  groupTransactionsByDay,
  type HistoryFilter,
} from '@/lib/transaction-groups';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';
import type { Category, Transaction } from '@/types/models';

function formatDayTotal(total: number): string {
  if (total === 0) return formatCurrency(0);
  return `${total > 0 ? '+' : '-'}${formatCurrency(Math.abs(total))}`;
}

const EMPTY_COPY: Record<HistoryFilter, { title: string; text: string }> = {
  all: {
    title: 'No transactions this month',
    text: 'Tap the + button to add your first expense or income.',
  },
  expense: {
    title: 'No expenses this month',
    text: 'Expenses you add will show up here.',
  },
  income: {
    title: 'No income this month',
    text: 'Income you add will show up here.',
  },
};

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [rowError, setRowError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { categories, refresh: refreshCategories } = useCategories();
  const { transactions, isLoading, isOffline, error, refetch, deleteTransaction } =
    useTransactionHistory(month);

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  const groups = useMemo(
    () => groupTransactionsByDay(filterTransactions(transactions, filter)),
    [transactions, filter],
  );

  // Flat position of each row, used to stagger the list entrance.
  const rowIndexById = useMemo(() => {
    const indexes = new Map<string, number>();
    let index = 0;
    for (const group of groups) {
      for (const transaction of group.transactions) {
        indexes.set(transaction.id, index);
        index += 1;
      }
    }
    return indexes;
  }, [groups]);

  // Refresh after any write anywhere in the app (adding, editing or deleting).
  useDataRefresh(() => {
    void refetch();
    void refreshCategories();
  });

  // Refresh after returning from the add/edit modal. The first focus is
  // already handled by the hook's initial load.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void refetch();
      // Categories can be created from the Add transaction screen.
      void refreshCategories();
    }, [refetch, refreshCategories]),
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([refetch(), refreshCategories()]);
  }, [refetch, refreshCategories]);

  // Retry when the app returns to the foreground, e.g. after airplane mode.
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

  function shiftMonth(offset: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
    setRowError(null);
  }

  function openTransaction(transaction: Transaction) {
    router.push({ pathname: '/add-transaction', params: { id: transaction.id } });
  }

  function confirmDelete(transaction: Transaction, swipeable: SwipeableMethods) {
    Alert.alert(
      'Delete transaction?',
      'This transaction will be removed from your history.',
      [
        { text: 'Cancel', style: 'cancel', onPress: () => swipeable.close() },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void deleteTransaction(transaction.id).then((result) => {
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

  const emptyCopy = EMPTY_COPY[filter];

  return (
    <View style={styles.root}>
      <HistoryHeader
        filter={filter}
        onChangeFilter={(next) => {
          setFilter(next);
          setRowError(null);
        }}
        onPressReports={() => router.push('/reports')}
      />

      <View style={[styles.sheet, { marginTop: insets.top + 136 }]}>
        {isLoading && transactions.length === 0 ? (
          <HistorySkeleton />
        ) : error && transactions.length === 0 ? (
          <View style={styles.state}>
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>History didn’t load</Text>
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
            <MonthSelector
              label={formatMonthYear(month)}
              onPrevious={() => shiftMonth(-1)}
              onNext={() => shiftMonth(1)}
            />

            {isOffline ? <OfflinePill /> : null}

            {rowError ?? error ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{rowError ?? error}</Text>
              </View>
            ) : null}

            {groups.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <ReceiptText size={26} color={colors.primary} strokeWidth={2} />
                </View>
                <Text style={styles.emptyTitle}>{emptyCopy.title}</Text>
                <Text style={styles.emptyText}>{emptyCopy.text}</Text>
              </View>
            ) : (
              <>
                <View style={styles.groups}>
                  {groups.map((group) => (
                    <View key={group.date} style={styles.group}>
                      <View style={styles.groupHeader}>
                        <Text style={styles.groupDate}>
                          {formatDayGroup(parseDateOnly(group.date))}
                        </Text>
                        <Text
                          style={[
                            styles.groupTotal,
                            group.total > 0
                              ? styles.incomeTotal
                              : group.total < 0
                                ? styles.expenseTotal
                                : null,
                          ]}>
                          {formatDayTotal(group.total)}
                        </Text>
                      </View>

                      <View style={styles.rows}>
                        {group.transactions.map((transaction) => (
                          <AnimatedListItem
                            key={transaction.id}
                            index={rowIndexById.get(transaction.id) ?? 0}>
                            <SwipeableTransactionRow
                              transaction={transaction}
                              category={
                                transaction.category_id
                                  ? (categoryById.get(transaction.category_id) ?? null)
                                  : null
                              }
                              onPress={() => openTransaction(transaction)}
                              onDelete={(swipeable) => confirmDelete(transaction, swipeable)}
                            />
                          </AnimatedListItem>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.hintRow}>
                  <ChevronsLeft size={14} color={colors.placeholder} strokeWidth={2} />
                  <Text style={styles.hintText}>Swipe left to delete · tap to edit</Text>
                </View>
              </>
            )}
          </ScrollView>
        )}
      </View>
    </View>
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
    gap: spacing.lg - 2,
  },
  groups: {
    gap: spacing.tight,
  },
  group: {
    gap: spacing.tight,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  groupDate: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  groupTotal: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  incomeTotal: {
    color: colors.income,
  },
  expenseTotal: {
    color: colors.expense,
  },
  rows: {
    gap: spacing.tight,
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
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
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
