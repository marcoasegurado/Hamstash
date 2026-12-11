import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, WifiOff } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LarderPrompt } from '@/components/home/larder-prompt';
import { LarderSkeleton } from '@/components/home/larder-skeleton';
import { DayLadder } from '@/components/larder/day-ladder';
import { LedgerSummary } from '@/components/larder/ledger-summary';
import { LedgerTransactionRow } from '@/components/larder/ledger-transaction-row';
import { MOOD_SLAB } from '@/components/larder/mood';
import { MoodMascot } from '@/components/larder/mood-mascot';
import { Perforation } from '@/components/larder/perforation';
import { SeedShape, SeedTray } from '@/components/larder/seed-tray';
import { Stamp } from '@/components/larder/stamp';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { AnimatedValue } from '@/components/ui/animated-value';
import { PageTransition } from '@/components/ui/page-transition';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useAllowance } from '@/hooks/use-allowance';
import { useAllowanceAlerts } from '@/hooks/use-allowance-alerts';
import { useAppResume } from '@/hooks/use-app-resume';
import { useCategories } from '@/hooks/use-categories';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { useFlushOfflineQueue } from '@/hooks/use-offline-sync';
import { useLarder } from '@/hooks/use-larder';
import { useRecentTransactions } from '@/hooks/use-recent-transactions';
import { formatDayGroup, formatLedgerDate, parseDateOnly, toDateOnly } from '@/lib/dates';
import { formatCurrency, formatCurrencyCompact } from '@/lib/formatters';
import { colors, fonts } from '@/theme';
import type { Category } from '@/types/models';

/** Show 3, but fetch a few more so today's biggest spend is usually in range. */
const RECENT_FETCH_LIMIT = 20;
const RECENT_VISIBLE = 3;

/**
 * Each mood was exported with its own viewBox and padding, so widths are tuned
 * to make the visible hamster roughly the same size on every slab.
 */
const MASCOT_WIDTH = {
  happy: 160,
  calm: 150,
  worried: 150,
  sad: 150,
} as const;

/** Scale the big balance down as it grows so it always fits beside the ladder. */
function heroAmountType(whole: string): { fontSize: number; lineHeight: number } {
  const length = whole.length;
  if (length <= 4) return { fontSize: 72, lineHeight: 76 };
  if (length === 5) return { fontSize: 68, lineHeight: 72 };
  if (length === 6) return { fontSize: 58, lineHeight: 62 };
  if (length === 7) return { fontSize: 50, lineHeight: 54 };
  return { fontSize: 44, lineHeight: 48 };
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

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
    transactions: recentAll,
    isLoading: isLoadingRecent,
    isOffline: isRecentOffline,
    error: recentError,
    refetch: refetchRecent,
  } = useRecentTransactions(RECENT_FETCH_LIMIT);
  const {
    categories,
    isOffline: isCategoriesOffline,
    refresh: refreshCategories,
  } = useCategories();
  const flushQueue = useFlushOfflineQueue();

  // One local notification the first time this period drops under 20% / 10%.
  useAllowanceAlerts({ summary, periodKey: allowance?.id ?? null });

  const isOffline = isAllowanceOffline || isRecentOffline || isCategoriesOffline;

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFocused, setIsFocused] = useState(true);

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  // Keep one Date per calendar day so the derived larder values stay memoized.
  const todayKey = toDateOnly(new Date());
  const today = useMemo(() => parseDateOnly(todayKey), [todayKey]);

  const larder = useLarder({
    summary,
    transactions: recentAll,
    categoryById,
    today,
  });

  const recent = useMemo(() => recentAll.slice(0, RECENT_VISIBLE), [recentAll]);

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
      setIsFocused(true);

      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return () => setIsFocused(false);
      }

      // Send anything saved offline before reloading the numbers.
      void flushQueue({ announce: false }).then(() => {
        void refresh();
        void refetchRecent();
      });
      // Categories can be created from the Add transaction screen.
      void refreshCategories();

      return () => setIsFocused(false);
    }, [flushQueue, refresh, refetchRecent, refreshCategories]),
  );

  const refreshAll = useCallback(async () => {
    await flushQueue({ announce: false });
    await Promise.all([refresh(), refetchRecent(), refreshCategories()]);
  }, [flushQueue, refresh, refetchRecent, refreshCategories]);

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

  const openSettings = useCallback(() => {
    router.navigate('/settings');
  }, [router]);

  const left = summary?.left ?? 0;
  const overspent = left < 0;
  const amountBody = formatCurrency(Math.abs(left)).replace(/[^\d.,]/g, '');

  return (
    <PageTransition style={styles.root}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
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
        {isLoading && !summary ? (
          <LarderSkeleton />
        ) : larder && summary ? (
          <View style={[styles.slab, { backgroundColor: MOOD_SLAB[larder.mood] }]}>
            <View style={[styles.slabInner, { paddingTop: insets.top + 28 }]}>
              <View style={styles.slabTop}>
                <Text style={styles.dateText}>{formatLedgerDate(today)}</Text>
                <Stamp label={larder.stamp} />
              </View>

              <View style={styles.slabBody}>
                <DayLadder
                  days={larder.ladder.days}
                  extraDays={larder.ladder.extraDays}
                />

                <View style={styles.slabMain}>
                  <Text style={styles.heroLabel}>LEFT TO SPEND</Text>
                  <AnimatedValue
                    value={`${overspent ? '-' : '+'}${amountBody}`}
                    containerStyle={styles.heroAmountRow}
                    style={styles.heroAmountLayer}>
                    {(key) => {
                      const body = key.slice(1);
                      const [wholePart = '0', centsPart = '00'] = body.split('.');
                      return (
                        <>
                          <Text style={styles.heroCurrency} allowFontScaling={false}>
                            {key.startsWith('-') ? '−₱' : '₱'}
                          </Text>
                          <Text
                            style={[styles.heroWhole, heroAmountType(wholePart)]}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.35}
                            allowFontScaling={false}>
                            {wholePart}
                          </Text>
                          <Text style={styles.heroCents} allowFontScaling={false}>
                            .{centsPart}
                          </Text>
                        </>
                      );
                    }}
                  </AnimatedValue>

                  <View style={styles.heroRule} />

                  <View style={styles.percentRow}>
                    <Text style={[styles.percentText, overspent && styles.overspent]}>
                      {overspent ? 'OVERSPENT' : `${larder.percentLeft}% LEFT`}
                    </Text>
                    <Text style={styles.spentText} numberOfLines={1}>
                      {formatCurrency(summary.spent)} spent of{' '}
                      {formatCurrency(summary.available)}
                    </Text>
                  </View>

                  <SeedTray slots={larder.seeds.slots} />

                  <View style={styles.legendRow}>
                    <SeedShape size={16} />
                    <Text style={styles.legendText} numberOfLines={1}>
                      {`= ${formatCurrencyCompact(larder.seeds.value)} left · hollow = spent${
                        larder.seeds.capped ? ` · +${larder.seeds.hidden}` : ''
                      }`}
                    </Text>
                  </View>

                  <Text
                    style={styles.paceHeadline}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}>
                    {larder.pace.headline}
                  </Text>
                  <Text style={styles.paceDetail}>{larder.pace.detail}</Text>
                </View>
              </View>
            </View>

            <View style={styles.shelf} pointerEvents="none" />
            <View style={styles.perforation} pointerEvents="none">
              <Perforation />
            </View>
            <View style={styles.mascot} pointerEvents="none">
              <MoodMascot
                mood={larder.mood}
                width={Math.min(
                  MASCOT_WIDTH[larder.mood],
                  Math.max(120, screenWidth * 0.46),
                )}
              />
            </View>
          </View>
        ) : error ? (
          <LarderPrompt
            tone="error"
            title="The larder didn’t open."
            message={error}
            actionLabel="Try again"
            onPress={() => {
              void refetch();
            }}
          />
        ) : (
          <LarderPrompt
            title="Nothing in the larder yet."
            message="Add your allowance and next date so the countdown can start."
            actionLabel="Set allowance"
            onPress={openSettings}
          />
        )}

        {summary ? (
          <View style={styles.ledger}>
            {isOffline ? (
              <View style={styles.offline}>
                <WifiOff size={12} color={colors.inkMuted} strokeWidth={1.8} />
                <Text style={styles.offlineText}>Offline · showing saved data</Text>
              </View>
            ) : null}

            {error ? (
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
                  <Text style={styles.retry}>TRY AGAIN</Text>
                </PressableScale>
              </View>
            ) : null}

            <LedgerSummary income={income} expenses={spent} />

            <View style={styles.recentHeader}>
              <Text style={styles.sectionLabel}>RECENT</Text>

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="See all transactions"
                hitSlop={8}
                activeScale={0.97}
                activeOpacity={0.6}
                onPress={() => {
                  router.navigate('/history');
                }}
                style={styles.seeAll}>
                <Text style={styles.seeAllText}>SEE ALL</Text>
                <ArrowRight size={12} color={colors.ink} strokeWidth={1.8} />
              </PressableScale>
            </View>

            {isLoadingRecent ? (
              <View style={styles.ledgerState}>
                <Text style={styles.ledgerStateText}>Loading the ledger…</Text>
              </View>
            ) : recentError ? (
              <View style={styles.ledgerState}>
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
                  <Text style={styles.retry}>TRY AGAIN</Text>
                </PressableScale>
              </View>
            ) : recent.length === 0 ? (
              <View style={styles.ledgerState}>
                <Text style={styles.ledgerStateText}>
                  No entries yet. Tap the seed to add your first one.
                </Text>
              </View>
            ) : (
              <View style={styles.recentList}>
                {recent.map((transaction, index) => {
                  const category = transaction.category_id
                    ? (categoryById.get(transaction.category_id) ?? null)
                    : null;
                  const categoryLabel =
                    category?.name ??
                    (transaction.type === 'income' ? 'Income' : 'No category');
                  const dayLabel = formatDayGroup(parseDateOnly(transaction.date));

                  return (
                    <AnimatedListItem key={transaction.id} index={index}>
                      <LedgerTransactionRow
                        transaction={transaction}
                        category={category}
                        subtitle={`${categoryLabel} · ${dayLabel}`}
                        onPress={() => {
                          router.push({
                            pathname: '/add-transaction',
                            params: { id: transaction.id },
                          });
                        }}
                      />
                    </AnimatedListItem>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>

      {isFocused ? <StatusBar style="dark" /> : null}
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    flexGrow: 1,
  },
  slab: {
    position: 'relative',
  },
  slabInner: {
    position: 'relative',
    minHeight: 480,
    paddingBottom: 18,
  },
  // The tear band straddles the slab's bottom edge: the top half cuts notches
  // into the mood colour, the bottom half sits on the paper below.
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
  slabTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingLeft: 66,
    paddingRight: 16,
  },
  dateText: {
    marginTop: 9,
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1,
    color: colors.ink,
  },
  slabBody: {
    flexDirection: 'row',
    marginTop: 9,
    paddingLeft: 14,
    paddingRight: 16,
    gap: 12,
  },
  slabMain: {
    flex: 1,
    minWidth: 0,
  },
  heroLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.2,
    color: colors.inkSoft,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  heroAmountLayer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexShrink: 1,
    minWidth: 0,
  },
  heroCurrency: {
    marginTop: 4,
    fontFamily: fonts.displayBold,
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
  },
  heroWhole: {
    flexShrink: 1,
    minWidth: 0,
    fontFamily: fonts.display,
    letterSpacing: -1.8,
    color: colors.ink,
  },
  heroCents: {
    alignSelf: 'flex-end',
    marginBottom: 10,
    fontFamily: fonts.mono,
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
  },
  heroRule: {
    height: 1,
    backgroundColor: colors.ruleStrong,
    marginTop: 6,
  },
  percentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 7,
  },
  percentText: {
    fontFamily: fonts.mono,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.63,
    color: colors.ink,
  },
  overspent: {
    color: colors.moneyOut,
  },
  spentText: {
    flexShrink: 1,
    fontFamily: fonts.monoRegular,
    fontSize: 10,
    lineHeight: 13,
    textAlign: 'right',
    color: colors.ink,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 7,
  },
  legendText: {
    flexShrink: 1,
    fontFamily: fonts.monoRegular,
    fontSize: 9,
    lineHeight: 12,
    color: colors.inkMuted,
  },
  paceHeadline: {
    marginTop: 22,
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.48,
    color: colors.ink,
  },
  paceDetail: {
    marginTop: 2,
    maxWidth: '52%',
    fontFamily: fonts.serifItalic,
    fontSize: 15,
    lineHeight: 18,
    color: colors.ink,
  },
  shelf: {
    position: 'absolute',
    left: 220,
    right: 12,
    bottom: 26,
    height: 1,
    backgroundColor: colors.ink,
    opacity: 0.35,
  },
  mascot: {
    position: 'absolute',
    right: 0,
    bottom: 4,
  },
  ledger: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 12,
  },
  offlineText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.4,
    color: colors.inkMuted,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.ruleStrong,
  },
  bannerText: {
    flexShrink: 1,
    fontFamily: fonts.monoRegular,
    fontSize: 10,
    lineHeight: 14,
    color: colors.moneyOut,
  },
  retry: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.6,
    color: colors.moneyOut,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  sectionLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.4,
    color: colors.ink,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  seeAllText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1,
    color: colors.ink,
  },
  ledgerState: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  ledgerStateText: {
    flexShrink: 1,
    fontFamily: fonts.serifItalic,
    fontSize: 15,
    lineHeight: 19,
    color: colors.inkMuted,
  },
  recentList: {
    paddingHorizontal: 20,
  },
});
