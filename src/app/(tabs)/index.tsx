import { useFocusEffect, useRouter } from 'expo-router';
import { Sparkle } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PurpleWave } from '@/components/decorations/purple-wave';
import { TransactionRow } from '@/components/history/transaction-row';
import { AllowanceCard } from '@/components/home/allowance-card';
import { AllowanceCardSkeleton } from '@/components/home/allowance-card-skeleton';
import { AllowancePrompt } from '@/components/home/allowance-prompt';
import { HamsterAvatar } from '@/components/home/hamster-avatar';
import { RecentListSkeleton } from '@/components/home/recent-list-skeleton';
import { SummaryCards } from '@/components/home/summary-cards';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { Button } from '@/components/ui/button';
import { Coin } from '@/components/ui/coin';
import { OfflinePill } from '@/components/ui/offline-pill';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useAllowance } from '@/hooks/use-allowance';
import { useAllowanceAlerts } from '@/hooks/use-allowance-alerts';
import { useAppResume } from '@/hooks/use-app-resume';
import { useCategories } from '@/hooks/use-categories';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { useRecentTransactions } from '@/hooks/use-recent-transactions';
import { formatDayGroup, parseDateOnly } from '@/lib/dates';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';
import type { Category } from '@/types/models';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    allowance,
    income,
    spent,
    summary,
    isLoading,
    isOffline: isAllowanceOffline,
    error,
    refetch,
    refresh,
  } = useAllowance();
  const {
    transactions: recent,
    isLoading: isLoadingRecent,
    isOffline: isRecentOffline,
    error: recentError,
    refetch: refetchRecent,
  } = useRecentTransactions(3);
  const {
    categories,
    isOffline: isCategoriesOffline,
    refresh: refreshCategories,
  } = useCategories();

  // One local notification the first time this period drops under 20% / 10%.
  useAllowanceAlerts({ summary, periodKey: allowance?.id ?? null });

  const isOffline = isAllowanceOffline || isRecentOffline || isCategoriesOffline;

  const [isRefreshing, setIsRefreshing] = useState(false);

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  // Refresh whenever a transaction, category or allowance is written anywhere in
  // the app. A modal presented over the tabs does not reliably blur this screen,
  // so focus events alone can miss a save.
  useDataRefresh(() => {
    void refresh();
    void refetchRecent();
    void refreshCategories();
  });

  // Also refresh on focus, which covers changes made outside this screen.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void refresh();
      void refetchRecent();
      // Categories can be created from the Add transaction screen.
      void refreshCategories();
    }, [refresh, refetchRecent, refreshCategories]),
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([refresh(), refetchRecent(), refreshCategories()]);
  }, [refresh, refetchRecent, refreshCategories]);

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

  return (
    <View style={styles.root}>
      <View style={[styles.header, { height: insets.top + 186 }]} pointerEvents="none">
        <View style={styles.wave}>
          <PurpleWave />
        </View>

        <View style={styles.decorations}>
          <Coin size={26} top={10} left={24} />
          <Coin size={20} top={14} left={168} labelSize={11} />
          <Coin size={22} top={56} left={250} />

          <Sparkle size={14} color={colors.white} fill={colors.white} style={styles.sparkleOne} />
          <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleTwo} />
          <Sparkle size={10} color={colors.white} fill={colors.white} style={styles.sparkleThree} />
        </View>
      </View>

      <View style={[styles.greetingRow, { top: insets.top + 24 }]}>
        <View style={styles.greetingTexts}>
          <Text style={styles.greeting}>Hi there!</Text>
          <Text style={styles.greetingSubtitle}>Here’s your allowance today.</Text>
        </View>

        <HamsterAvatar />
      </View>

      <View style={[styles.sheet, { top: insets.top + 186 }]} pointerEvents="none" />

      <ScrollView
        style={[styles.scroll, { top: insets.top + 88 }]}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}>
        {isOffline ? <OfflinePill /> : null}

        {isLoading ? (
          <AllowanceCardSkeleton />
        ) : allowance && summary ? (
          <AllowanceCard summary={summary} />
        ) : error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Home didn’t load</Text>
            <Text style={styles.errorText}>{error}</Text>
            <Button
              label="Try again"
              onPress={() => {
                void refetch();
              }}
            />
          </View>
        ) : (
          <AllowancePrompt
            onPress={() => {
              router.navigate('/settings');
            }}
          />
        )}

        {allowance && error ? (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{error}</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Try loading your totals again"
              hitSlop={8}
              activeScale={0.97}
              activeOpacity={0.6}
              onPress={() => {
                void refetch();
              }}>
              <Text style={styles.retry}>Try again</Text>
            </PressableScale>
          </View>
        ) : null}

        <SummaryCards income={income} expenses={spent} />

        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent transactions</Text>

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="See all transactions"
              hitSlop={8}
              activeScale={0.97}
              activeOpacity={0.6}
              onPress={() => {
                router.navigate('/history');
              }}>
              <Text style={styles.seeAll}>See all</Text>
            </PressableScale>
          </View>

          {isLoadingRecent ? (
            <RecentListSkeleton />
          ) : recentError ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{recentError}</Text>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Try loading recent transactions again"
                hitSlop={8}
                activeScale={0.97}
                activeOpacity={0.6}
                onPress={() => {
                  void refetchRecent();
                }}>
                <Text style={styles.retry}>Try again</Text>
              </PressableScale>
            </View>
          ) : recent.length === 0 ? (
            <View style={styles.emptyRecent}>
              <Text style={styles.emptyRecentText}>
                No transactions yet. Tap the + button to add your first one.
              </Text>
            </View>
          ) : (
            <View style={styles.recentList}>
              {recent.map((transaction, index) => {
                const category = transaction.category_id
                  ? (categoryById.get(transaction.category_id) ?? null)
                  : null;
                const categoryLabel =
                  category?.name ?? (transaction.type === 'income' ? 'Income' : 'No category');
                const dayLabel = formatDayGroup(parseDateOnly(transaction.date));

                return (
                  <AnimatedListItem key={transaction.id} index={index}>
                    <TransactionRow
                      transaction={transaction}
                      category={category}
                      subtitle={`${categoryLabel} · ${dayLabel}`}
                      onPress={() => {
                        router.push({ pathname: '/add-transaction', params: { id: transaction.id } });
                      }}
                    />
                  </AnimatedListItem>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  wave: {
    position: 'absolute',
    top: 0,
    left: -30,
    right: -30,
    height: 218,
  },
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sparkleOne: {
    position: 'absolute',
    top: 20,
    left: 84,
  },
  sparkleTwo: {
    position: 'absolute',
    top: 28,
    left: 232,
  },
  sparkleThree: {
    position: 'absolute',
    top: 98,
    left: 268,
  },
  greetingRow: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  greetingTexts: {
    flexShrink: 1,
    gap: 2,
  },
  greeting: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.white,
  },
  greetingSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.whiteSoft,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    ...shadows.sheet,
  },
  scroll: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xxl,
    gap: spacing.lg,
  },
  errorCard: {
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
  banner: {
    gap: spacing.xs,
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
  retry: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  recentSection: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  seeAll: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
  emptyRecent: {
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.row,
  },
  emptyRecentText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  recentList: {
    gap: spacing.tight,
  },
});
