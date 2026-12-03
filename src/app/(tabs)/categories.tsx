import { useFocusEffect } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoriesHeader } from '@/components/categories/categories-header';
import { CategoriesSkeleton } from '@/components/categories/categories-skeleton';
import { CategoryCard } from '@/components/categories/category-card';
import { CategoryFormSheet } from '@/components/categories/category-form-sheet';
import { CategoryRow } from '@/components/categories/category-row';
import { AnimatedListItem } from '@/components/ui/animated-list-item';
import { Button } from '@/components/ui/button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useCategories } from '@/hooks/use-categories';
import { useCategorySpending } from '@/hooks/use-category-spending';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';
import type { Category } from '@/types/models';

function countLabel(count: number): string {
  return `${count} ${count === 1 ? 'category' : 'categories'}`;
}

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const {
    categories,
    isLoading,
    isSaving,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch,
    refresh,
  } = useCategories();
  // Spending this month, so each category can show how much of its limit is used.
  const { spending } = useCategorySpending(new Date());

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetCategory, setSheetCategory] = useState<Category | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const defaultCategories = categories.filter((category) => category.is_default);
  const customCategories = categories.filter((category) => !category.is_default);
  const cardWidth = (width - layout.screenPadding * 2 - spacing.tight) / 2;

  // A category can also be created from the Add transaction screen, so reload
  // quietly whenever the tab regains focus. The first focus is the hook's
  // initial load.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void refresh();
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

  return (
    <View style={styles.root}>
      <CategoriesHeader onAdd={openCreate} />

      <View style={[styles.sheet, { marginTop: insets.top + 116 }]}>
        {isLoading ? (
          <CategoriesSkeleton />
        ) : error && categories.length === 0 ? (
          <View style={styles.state}>
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>Categories didn’t load</Text>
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
            showsVerticalScrollIndicator={false}>
            {error || rowError ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{error ?? rowError}</Text>
              </View>
            ) : null}

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Default categories</Text>
                <Text style={styles.sectionCount}>{countLabel(defaultCategories.length)}</Text>
              </View>

              {defaultCategories.length > 0 ? (
                <View style={styles.grid}>
                  {defaultCategories.map((category, index) => (
                    <AnimatedListItem key={category.id} index={index} style={{ width: cardWidth }}>
                      <CategoryCard
                        category={category}
                        width={cardWidth}
                        spent={spending.get(category.id) ?? null}
                        onPress={openEdit}
                      />
                    </AnimatedListItem>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyText}>No default categories left.</Text>
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>My categories</Text>
                <Text style={styles.sectionCount}>{countLabel(customCategories.length)}</Text>
              </View>

              {customCategories.length > 0 ? (
                <View style={styles.rows}>
                  {customCategories.map((category, index) => (
                    <AnimatedListItem key={category.id} index={index}>
                      <CategoryRow
                        category={category}
                        spent={spending.get(category.id) ?? null}
                        onEdit={openEdit}
                        onDelete={confirmDelete}
                      />
                    </AnimatedListItem>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyText}>
                  You haven’t added any custom categories yet.
                </Text>
              )}
            </View>

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="New category"
              onPress={openCreate}
              activeScale={0.98}
              style={styles.newButton}>
              <Plus size={18} color={colors.primary} strokeWidth={2.5} />
              <Text style={styles.newLabel}>New category</Text>
            </PressableScale>
          </ScrollView>
        )}
      </View>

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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.tight,
  },
  rows: {
    gap: spacing.tight,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  newButton: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.whiteMuted,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryLighter,
    borderRadius: radii.md,
  },
  newLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primary,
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
});
