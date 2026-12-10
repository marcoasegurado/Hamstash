import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MonthSelector } from '@/components/history/month-selector';
import { ComparisonCard } from '@/components/reports/comparison-card';
import { DailyAverageCard } from '@/components/reports/daily-average-card';
import { ReportHeader } from '@/components/reports/report-header';
import { ReportSkeleton } from '@/components/reports/report-skeleton';
import { ReportState } from '@/components/reports/report-state';
import { SpendingByCategoryCard } from '@/components/reports/spending-by-category-card';
import { TopCategoriesCard } from '@/components/reports/top-categories-card';
import { OfflinePill } from '@/components/ui/offline-pill';
import { PageTransition } from '@/components/ui/page-transition';
import { useAppResume } from '@/hooks/use-app-resume';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { useReport } from '@/hooks/use-report';
import { formatMonthLong, formatMonthYear } from '@/lib/dates';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

const LOAD_ERROR =
  'Something went wrong while loading your numbers. Check your connection and try again.';

export default function ReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { report, isLoading, isOffline, error, refetch } = useReport(month);

  useDataRefresh(() => {
    void refetch();
  });

  // Refresh after coming back from add/edit; the first focus is already
  // covered by the hook's initial load.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void refetch();
    }, [refetch]),
  );

  useAppResume(() => {
    void refetch();
  });

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  function goBack() {
    router.navigate('/history');
  }

  function shiftMonth(offset: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }

  const hasData = report.hasData;
  const showError = Boolean(error) && !hasData && !isLoading;
  const showEmpty = !isLoading && !showError && !hasData;

  return (
    <PageTransition style={styles.root}>
      <ReportHeader onBack={goBack} />

      <View style={[styles.sheet, { marginTop: insets.top + 112 }]}>
        <View style={styles.monthBar}>
          <MonthSelector
            label={formatMonthYear(month)}
            onPrevious={() => shiftMonth(-1)}
            onNext={() => shiftMonth(1)}
          />
        </View>

        {isLoading && !hasData ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <ReportSkeleton />
          </ScrollView>
        ) : showError ? (
          <ReportState
            variant="error"
            message={LOAD_ERROR}
            onAction={() => {
              void refetch();
            }}
            onBack={goBack}
          />
        ) : showEmpty ? (
          <ReportState
            variant="empty"
            monthLabel={formatMonthLong(month)}
            onAction={() => router.push('/add-transaction')}
          />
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

            {error ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{LOAD_ERROR}</Text>
              </View>
            ) : null}

            <SpendingByCategoryCard
              categories={report.categories}
              total={report.totalSpent}
            />

            <ComparisonCard
              comparisons={report.comparisons}
              monthLabel={report.monthLabel}
              previousMonthLabel={report.previousMonthLabel}
            />

            {report.topCategories.length > 0 ? (
              <TopCategoriesCard
                categories={report.topCategories}
                totalSpent={report.totalSpent}
              />
            ) : null}

            <DailyAverageCard
              average={report.dailyAverage}
              previousMonthLabel={report.previousMonthLabel}
            />
          </ScrollView>
        )}
      </View>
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
    overflow: 'hidden',
    ...shadows.sheet,
  },
  monthBar: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.huge,
    gap: spacing.lg - 2,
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
});
