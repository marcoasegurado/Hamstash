import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WifiOff } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoriesHeader } from '@/components/categories/categories-header';
import { CategoriesSkeleton } from '@/components/categories/categories-skeleton';
import { CategoryFormSheet } from '@/components/categories/category-form-sheet';
import { CategoryLedgerRow } from '@/components/categories/category-ledger-row';
import { CustomCategoryRow } from '@/components/categories/custom-category-row';
import { PaperButton } from '@/components/larder/paper-button';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { PageTransition } from '@/components/ui/page-transition';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useCategories } from '@/hooks/use-categories';
import { useCategorySpending } from '@/hooks/use-category-spending';
import { formatMonthYear } from '@/lib/dates';
import { colors, fonts } from '@/theme';
import type { Category } from '@/types/models';

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const {
    categories,
    isLoading,
    isSaving,
    isOffline,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch,
    refresh,
  } = useCategories();
  // Spending this month, so each label can show how much went out under it.
  const { spending, refresh: refreshSpending } = useCategorySpending(new Date());

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetCategory, setSheetCategory] = useState<Category | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFocused, setIsFocused] = useState(true);

  const defaultCategories = categories.filter((category) => category.is_default);
  const customCategories = categories.filter((category) => !category.is_default);

  // A category can also be created from the Add transaction screen, so reload
  // quietly whenever the tab regains focus. The first focus is the hook's
  // initial load.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);

      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return () => setIsFocused(false);
      }

      void refresh();
      return () => setIsFocused(false);
    }, [refresh]),
  );

  function openCreate() {
    setSheetCategory(null);
    setIsSheetOpen(true);
  }

  function openEdit(category: Category) {
    setSheetCategory(category);
    setIsSheetOpen(true);
  }

  function closeSheet() {
    setIsSheetOpen(false);
  }

  function confirmDelete(category: Category) {
    Alert.alert(
      `Delete ${category.name}?`,
      'Transactions in this category keep their history, but they will no longer have a category.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setRowError(null);
            void deleteCategory(category.id).then((result) => {
              if (result.error) setRowError(result.error);
            });
          },
        },
      ],
    );
  }

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refresh(), refreshSpending()]);
    } finally {
      setIsRefreshing(false);
    }
  }, [refresh, refreshSpending]);

  const isInitialError = Boolean(error) && categories.length === 0;
  const bannerText = rowError ?? (categories.length > 0 ? error : null);

  return (
    <PageTransition style={styles.root}>
      <View
        pointerEvents="none"
        style={[styles.marginLeft, { top: insets.top + 16 }]}
      />
      <View
        pointerEvents="none"
        style={[styles.marginRight, { top: insets.top + 16 }]}
      />

      {isLoading && categories.length === 0 ? (
        <ScrollView
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={styles.loading}
          showsVerticalScrollIndicator={false}>
          <CategoriesSkeleton />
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
          <CategoriesHeader
            defaultCount={defaultCategories.length}
            customCount={customCategories.length}
            monthLabel={formatMonthYear(new Date())}
          />

          {isOffline ? (
            <View style={styles.offline}>
              <WifiOff size={12} color={colors.inkMuted} strokeWidth={1.8} />
              <Text style={styles.offlineText}>Offline · showing saved data</Text>
            </View>
          ) : null}

          {bannerText ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{bannerText}</Text>
            </View>
          ) : null}

          {isInitialError ? (
            <View style={styles.state}>
              <View style={styles.stateStamp}>
                <Text style={styles.stateStampText}>SHELF UNAVAILABLE</Text>
              </View>
              <Text style={styles.stateTitle}>The shelf didn’t open.</Text>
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
          ) : (
            <>
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>DEFAULT CATEGORIES</Text>
                  <Text style={styles.sectionMeta}>SPENT</Text>
                </View>
                <View style={styles.sectionRule} />

                {defaultCategories.length > 0 ? (
                  defaultCategories.map((category, index) => (
                    <AnimatedListItem key={category.id} index={index}>
                      <CategoryLedgerRow
                        category={category}
                        index={index + 1}
                        spent={spending.get(category.id) ?? null}
                        onPress={openEdit}
                      />
                    </AnimatedListItem>
                  ))
                ) : (
                  <Text style={styles.sectionEmpty}>No default labels left.</Text>
                )}
              </View>

              <View style={[styles.section, styles.customSection]}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>YOUR OWN LABELS</Text>
                  <Text style={styles.sectionMeta}>
                    {String(customCategories.length).padStart(2, '0')}
                  </Text>
                </View>
                <View style={styles.sectionRule} />

                {customCategories.length > 0 ? (
                  customCategories.map((category, index) => (
                    <AnimatedListItem key={category.id} index={index}>
                      <CustomCategoryRow
                        category={category}
                        spent={spending.get(category.id) ?? null}
                        onEdit={openEdit}
                        onDelete={confirmDelete}
                      />
                    </AnimatedListItem>
                  ))
                ) : (
                  <Text style={styles.customEmpty}>Nothing on this shelf yet.</Text>
                )}
              </View>

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Register a category"
                onPress={openCreate}
                activeScale={0.98}
                activeOpacity={0.85}
                style={styles.addButton}>
                <Text style={styles.addPlus}>+</Text>
                <Text style={styles.addLabel}>REGISTER A CATEGORY</Text>
              </PressableScale>

              <Text style={styles.hint}>DEFAULT LABELS STAY IN THE LEDGER</Text>
            </>
          )}
        </ScrollView>
      )}

      <CategoryFormSheet
        visible={isSheetOpen}
        category={sheetCategory}
        isSaving={isSaving}
        onClose={closeSheet}
        onSubmit={(input) =>
          sheetCategory ? updateCategory(sheetCategory.id, input) : addCategory(input)
        }
        onDelete={(category) => deleteCategory(category.id)}
      />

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
    marginTop: 10,
  },
  offlineText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.4,
    color: colors.inkMuted,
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
  section: {
    marginTop: 14,
    paddingHorizontal: 20,
  },
  customSection: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    minHeight: 14,
  },
  sectionTitle: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  sectionMeta: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 0.6,
    color: colors.inkMuted,
  },
  sectionRule: {
    height: 1,
    marginTop: 5,
    backgroundColor: colors.ink,
  },
  sectionEmpty: {
    paddingVertical: 12,
    fontFamily: fonts.serifItalic,
    fontSize: 15,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  customEmpty: {
    paddingVertical: 12,
    paddingLeft: 7,
    fontFamily: fonts.serifItalic,
    fontSize: 15,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  addButton: {
    height: 44,
    marginHorizontal: 20,
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.2,
    borderColor: colors.ink,
  },
  addPlus: {
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 18,
    color: colors.ink,
  },
  addLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.6,
    color: colors.ink,
  },
  hint: {
    marginTop: 14,
    paddingHorizontal: 20,
    textAlign: 'center',
    fontFamily: fonts.monoRegular,
    fontSize: 7.5,
    lineHeight: 10,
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
