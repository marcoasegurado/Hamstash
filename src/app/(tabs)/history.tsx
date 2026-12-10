import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WifiOff } from 'lucide-react-native';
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

import { FilterPills } from '@/components/history/filter-pills';
import { HistoryHeader } from '@/components/history/history-header';
import { HistorySkeleton } from '@/components/history/history-skeleton';
import { HistoryTotals } from '@/components/history/history-totals';
import { SwipeableTransactionRow } from '@/components/history/swipeable-transaction-row';
import { MonthStepper } from '@/components/larder/month-stepper';
import { PaperButton } from '@/components/larder/paper-button';
import { Perforation } from '@/components/larder/perforation';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { PageTransition } from '@/components/ui/page-transition';
import { useAppResume } from '@/hooks/use-app-resume';
import { useCategories } from '@/hooks/use-categories';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { useFlushOfflineQueue } from '@/hooks/use-offline-sync';
import { useTransactionHistory } from '@/hooks/use-transaction-history';
import { roundMoney } from '@/lib/allowance';
import { formatLedgerDayHeading, formatMonthYear, parseDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import {
  filterTransactions,
  groupTransactionsByDay,
  type HistoryFilter,
} from '@/lib/transaction-groups';
import { colors, fonts } from '@/theme';
import type { Category, Transaction } from '@/types/models';

function formatDayTotal(total: number): string {
  if (total === 0) return formatCurrency(0);
  return `${total > 0 ? '+' : '−'}${formatCurrency(Math.abs(total))}`;
}

const EMPTY_COPY: Record<HistoryFilter, { title: string; text: string }> = {
  all: {
    title: 'Nothing logged this month',
    text: 'The page stays blank until you add an expense or income with the seed button.',
  },
  expense: {
    title: 'No expenses this month',
    text: 'Money out you add will show up on this page.',
  },
  income: {
    title: 'No income this month',
    text: 'Money in you add will show up on this page.',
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
  const [isFocused, setIsFocused] = useState(true);

  const { categories, refresh: refreshCategories } = useCategories();
  const { transactions, isLoading, isOffline, error, refetch, deleteTransaction } =
    useTransactionHistory(month);
  const flushQueue = useFlushOfflineQueue();

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  const filtered = useMemo(
    () => filterTransactions(transactions, filter),
    [transactions, filter],
  );

  const groups = useMemo(() => groupTransactionsByDay(filtered), [filtered]);

  const totals = useMemo(() => {
    let income = 0;
    let expenses = 0;

    for (const transaction of filtered) {
      if (transaction.type === 'income') income += transaction.amount;
      else expenses += transaction.amount;
    }

    return { income: roundMoney(income), expenses: roundMoney(expenses) };
  }, [filtered]);

  const counts = useMemo<Record<HistoryFilter, number>>(() => {
    let expense = 0;
    let income = 0;

    for (const transaction of transactions) {
      if (transaction.type === 'income') income += 1;
      else expense += 1;
    }

    return { all: transactions.length, expense, income };
  }, [transactions]);

  // 1-based position of each row in the visible ledger, used for the "01" line
  // numbers and to stagger the list entrance.
  const entryById = useMemo(() => {
    const entries = new Map<string, number>();
    let entry = 1;
    for (const group of groups) {
      for (const transaction of group.transactions) {
        entries.set(transaction.id, entry);
        entry += 1;
      }
    }
    return entries;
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
      setIsFocused(true);

      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return () => setIsFocused(false);
      }

      // A save made offline is sent as soon as this screen is opened again.
      void flushQueue({ announce: false }).then(() => {
        void refetch();
      });
      // Categories can be created from the Add transaction screen.
      void refreshCategories();

      return () => setIsFocused(false);
    }, [flushQueue, refetch, refreshCategories]),
  );

  const refreshAll = useCallback(async () => {
    await flushQueue({ announce: false });
    await Promise.all([refetch(), refreshCategories()]);
  }, [flushQueue, refetch, refreshCategories]);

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
              } else {
                setRowError(null);
              }
            });
          },
        },
      ],
      { cancelable: true, onDismiss: () => swipeable.close() },
    );
  }

  const emptyCopy = EMPTY_COPY[filter];
  const isInitialError = Boolean(error) && transactions.length === 0;
  const bannerText = rowError ?? (transactions.length > 0 ? error : null);

  return (
    <PageTransition style={styles.root}>
      <View
        pointerEvents="none"
        style={[styles.marginLeft, { top: insets.top + 12 }]}
      />
      <View
        pointerEvents="none"
        style={[styles.marginRight, { top: insets.top + 12 }]}
      />

      {isLoading && transactions.length === 0 ? (
        <ScrollView
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={styles.loading}
          showsVerticalScrollIndicator={false}>
          <HistorySkeleton />
        </ScrollView>
      ) : (
        <ScrollView
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.ink}
              colors={[colors.ink]}
              progressBackgroundColor={colors.paper}
            />
          }
          showsVerticalScrollIndicator={false}>
          <HistoryHeader onPressReports={() => router.push('/reports')} />

          {isOffline ? (
            <View style={styles.offline}>
              <WifiOff size={12} color={colors.inkMuted} strokeWidth={1.8} />
              <Text style={styles.offlineText}>Offline · showing saved data</Text>
            </View>
          ) : null}

          <View style={styles.month}>
            <MonthStepper
              label={formatMonthYear(month)}
              onPrevious={() => shiftMonth(-1)}
              onNext={() => shiftMonth(1)}
            />
          </View>

          <View style={styles.filters}>
            <FilterPills
              value={filter}
              counts={counts}
              onChange={(next) => {
                setFilter(next);
                setRowError(null);
              }}
            />
          </View>

          {bannerText ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{bannerText}</Text>
            </View>
          ) : null}

          {isInitialError ? null : (
            <>
              <View style={styles.totals}>
                <HistoryTotals income={totals.income} expenses={totals.expenses} />
              </View>

              <View style={styles.tear}>
                <View style={styles.tearRule} />
                <Perforation />
              </View>
            </>
          )}

          {isInitialError ? (
            <View style={styles.state}>
              <View style={styles.stateStamp}>
                <Text style={styles.stateStampText}>PAGE UNAVAILABLE</Text>
              </View>
              <Text style={styles.stateTitle}>The ledger didn’t open.</Text>
              <Text style={styles.stateText}>{error}</Text>
              <View style={styles.stateAction}>
                <PaperButton
                  label="Try again"
                  onPress={() => {
                    void refetch();
                  }}
                />
              </View>
            </View>
          ) : groups.length === 0 ? (
            <View style={styles.state}>
              <View style={styles.stateStamp}>
                <Text style={styles.stateStampText}>EMPTY PAGE</Text>
              </View>
              <Text style={styles.stateTitle}>{emptyCopy.title}</Text>
              <Text style={styles.stateText}>{emptyCopy.text}</Text>
            </View>
          ) : (
            <>
              <View style={styles.groups}>
                {groups.map((group) => (
                  <View key={group.date} style={styles.group}>
                    <View style={styles.dayHeading}>
                      <Text style={styles.dayDate} numberOfLines={1}>
                        {formatLedgerDayHeading(parseDateOnly(group.date))}
                      </Text>
                      <Text
                        style={[
                          styles.dayTotal,
                          group.total > 0
                            ? styles.dayIncome
                            : group.total < 0
                              ? styles.dayExpense
                              : null,
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.8}>
                        {formatDayTotal(group.total)}
                      </Text>
                    </View>

                    {group.transactions.map((transaction) => {
                      const category = transaction.category_id
                        ? (categoryById.get(transaction.category_id) ?? null)
                        : null;
                      const categoryLabel =
                        category?.name ??
                        (transaction.type === 'income' ? 'Income' : 'Expense');
                      const meta = transaction.note?.trim()
                        ? categoryLabel
                        : transaction.type === 'income'
                          ? 'INCOME'
                          : 'EXPENSE';
                      const entry = entryById.get(transaction.id) ?? 1;

                      return (
                        <AnimatedListItem key={transaction.id} index={entry - 1}>
                          <SwipeableTransactionRow
                            transaction={transaction}
                            category={category}
                            entry={entry}
                            meta={meta}
                            onPress={() => openTransaction(transaction)}
                            onDelete={(swipeable) => confirmDelete(transaction, swipeable)}
                          />
                        </AnimatedListItem>
                      );
                    })}
                  </View>
                ))}
              </View>

              <View style={styles.bottomRule} />
              <Text style={styles.hint}>TAP ENTRY TO EDIT  ·  SWIPE LEFT TO REMOVE</Text>
            </>
          )}
        </ScrollView>
      )}

      {isFocused ? <StatusBar style="dark" /> : null}
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  marginLeft: {
    position: 'absolute',
    left: 13,
    bottom: 16,
    width: 1,
    backgroundColor: colors.ledgerMargin,
  },
  marginRight: {
    position: 'absolute',
    right: 13,
    bottom: 16,
    width: 1,
    backgroundColor: colors.ledgerMargin,
  },
  content: {
    paddingBottom: 32,
  },
  loading: {
    flexGrow: 1,
  },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 8,
  },
  offlineText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.4,
    color: colors.inkMuted,
  },
  month: {
    marginHorizontal: 20,
    marginTop: 14,
  },
  filters: {
    marginHorizontal: 20,
    marginTop: 10,
  },
  banner: {
    marginHorizontal: 20,
    marginTop: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.ruleStrong,
  },
  bannerText: {
    fontFamily: fonts.monoRegular,
    fontSize: 10,
    lineHeight: 14,
    color: colors.moneyOut,
  },
  totals: {
    marginHorizontal: 20,
  },
  tear: {
    position: 'relative',
  },
  tearRule: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 5,
    height: 1,
    backgroundColor: colors.ledgerRule,
  },
  groups: {
    paddingHorizontal: 20,
  },
  group: {
    marginTop: 16,
  },
  dayHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    minHeight: 21,
    marginBottom: 3,
  },
  dayDate: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 1,
    color: colors.ink,
  },
  dayTotal: {
    flexShrink: 0,
    fontFamily: fonts.mono,
    fontSize: 10.5,
    lineHeight: 14,
    textAlign: 'right',
    color: colors.inkMuted,
  },
  dayIncome: {
    color: colors.ink,
  },
  dayExpense: {
    color: colors.moneyOut,
  },
  bottomRule: {
    marginHorizontal: 20,
    marginTop: 18,
    height: 1,
    backgroundColor: colors.ledgerRule,
  },
  hint: {
    marginTop: 13,
    paddingHorizontal: 20,
    textAlign: 'center',
    fontFamily: fonts.monoRegular,
    fontSize: 8,
    lineHeight: 11,
    letterSpacing: 0.25,
    color: colors.inkMuted,
  },
  state: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 46,
    paddingBottom: 28,
    gap: 10,
  },
  stateStamp: {
    borderWidth: 1.2,
    borderColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 2,
  },
  stateStampText: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  stateTitle: {
    maxWidth: 280,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.52,
    textAlign: 'center',
    color: colors.ink,
  },
  stateText: {
    maxWidth: 270,
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    lineHeight: 21,
    textAlign: 'center',
    color: colors.inkSoft,
  },
  stateAction: {
    marginTop: 8,
  },
});
