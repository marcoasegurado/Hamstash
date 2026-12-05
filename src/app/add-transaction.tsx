import { Check, StickyNote } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Alert,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryFormSheet } from '@/components/categories/category-form-sheet';
import { AddTransactionHeader } from '@/components/transactions/add-transaction-header';
import { AmountCard } from '@/components/transactions/amount-card';
import { CategoryChip, NewCategoryChip } from '@/components/transactions/category-chip';
import { DateField } from '@/components/transactions/date-field';
import { TransactionDatePicker } from '@/components/transactions/date-picker';
import { SaveSuccess } from '@/components/transactions/save-success';
import {
  CategoryChipsSkeleton,
  TransactionFormSkeleton,
} from '@/components/transactions/transaction-form-skeleton';
import { TypeToggle } from '@/components/transactions/type-toggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PressableScale } from '@/components/ui/pressable-scale';
import { RepeatField } from '@/components/ui/repeat-field';
import { useCategories, type CategoryInput } from '@/hooks/use-categories';
import { useAuth } from '@/hooks/use-auth';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useKeyboardVisibleField } from '@/hooks/use-keyboard-visible-field';
import { useTransactions } from '@/hooks/use-transactions';
import { fetchCategoryMonthSpent } from '@/lib/category-spending';
import { parseDateOnly, toDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';
import type { RepeatChoice, TransactionType } from '@/types/models';

export default function AddTransactionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id, repeat: repeatParam } = useLocalSearchParams<{ id?: string; repeat?: string }>();
  const isEditing = Boolean(id);

  const {
    categories,
    isLoading: isLoadingCategories,
    isSaving: isSavingCategory,
    error: categoriesError,
    addCategory,
    refetch: refetchCategories,
  } = useCategories();
  const { addTransaction, updateTransaction, getTransaction, isSaving } = useTransactions();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [date, setDate] = useState(() => new Date());
  const [note, setNote] = useState('');
  const [repeat, setRepeat] = useState<RepeatChoice>(() =>
    repeatParam === 'weekly' || repeatParam === 'monthly' ? repeatParam : 'never',
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingTransaction, setIsLoadingTransaction] = useState(isEditing);
  const [loadFailed, setLoadFailed] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { onScroll, ensureVisible } = useKeyboardVisibleField(scrollRef);

  // Editing: load the existing transaction and fill the form once.
  useEffect(() => {
    if (!id) return;

    let isActive = true;
    setIsLoadingTransaction(true);
    setLoadFailed(null);

    void getTransaction(id).then((result) => {
      if (!isActive) return;

      if (result.error || !result.transaction) {
        setLoadFailed(result.error ?? 'That transaction could not be found.');
        setIsLoadingTransaction(false);
        return;
      }

      const transaction = result.transaction;
      setType(transaction.type);
      setAmount(Number(transaction.amount).toFixed(2));
      setCategoryId(transaction.category_id);
      setDate(parseDateOnly(transaction.date));
      setNote(transaction.note ?? '');
      setIsLoadingTransaction(false);
    });

    return () => {
      isActive = false;
    };
  }, [id, getTransaction]);

  // New expenses need a category, so preselect the first one and recover if
  // the selected category disappears (for example, it was deleted on the
  // Categories tab). Income can be saved without a category.
  useEffect(() => {
    if (isEditing || type !== 'expense') return;
    if (categoryId && categories.some((category) => category.id === categoryId)) return;
    setCategoryId(categories[0]?.id ?? null);
  }, [categories, categoryId, type, isEditing]);

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  async function handleSave() {
    if (isSaving || isLoadingTransaction) return;

    setError(null);

    const parsedAmount = Number(amount);
    if (!amount.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }

    if (type === 'expense' && !categoryId) {
      setError(
        isLoadingCategories
          ? 'Categories are still loading. Try again in a moment.'
          : 'Pick a category for this expense.',
      );
      return;
    }

    const input = {
      type,
      amount: parsedAmount,
      categoryId,
      date: toDateOnly(date),
      note: note.trim() ? note.trim() : null,
      // Editing a single transaction never creates or changes a schedule.
      repeat: isEditing ? null : repeat === 'never' ? null : repeat,
    };

    const result =
      isEditing && id ? await updateTransaction(id, input) : await addTransaction(input);

    if (result.error) {
      setError(result.error);
      return;
    }

    await warnIfOverLimit();

    // Celebrate the save, then head back (the overlay reports when it is done).
    Keyboard.dismiss();
    setIsSaved(true);
  }

  /**
   * After a save, tell the user when the category's monthly limit is now
   * passed. The save already happened, so this only warns.
   */
  async function warnIfOverLimit() {
    if (type !== 'expense' || !categoryId || !userId) return;

    const category = categories.find((item) => item.id === categoryId);
    if (!category || category.monthly_limit === null) return;

    const limit = Number(category.monthly_limit);
    if (!Number.isFinite(limit) || limit <= 0) return;

    const spent = await fetchCategoryMonthSpent(userId, category.id, toDateOnly(date));
    if (spent === null || spent <= limit) return;

    await new Promise<void>((resolve) => {
      Alert.alert(
        `${category.name} is over its limit`,
        `You have spent ${formatCurrency(spent)} in ${category.name} this month — ` +
          `${formatCurrency(spent - limit)} over the ${formatCurrency(limit)} limit. ` +
          'The expense was saved.',
        [{ text: 'OK', onPress: () => resolve() }],
        { cancelable: false, onDismiss: () => resolve() },
      );
    });
  }

  async function handleCreateCategory(input: CategoryInput) {
    const result = await addCategory(input);
    if (!result.error && result.category) {
      setCategoryId(result.category.id);
    }
    return result;
  }

  const saveLabel = isEditing
    ? 'Save changes'
    : type === 'expense'
      ? 'Save expense'
      : 'Save income';

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <AddTransactionHeader
        onBack={goBack}
        title={isEditing ? 'Edit transaction' : 'Add transaction'}
      />

      <View
        style={[styles.sheetBackground, { top: insets.top + 126 }]}
        pointerEvents="none"
      />

      {isEditing && isLoadingTransaction ? (
        <ScrollView
          style={[styles.scroll, { top: insets.top + 84 }]}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + spacing.xxl },
          ]}
          showsVerticalScrollIndicator={false}>
          <TransactionFormSkeleton />
        </ScrollView>
      ) : loadFailed ? (
        <View style={[styles.loadState, { top: insets.top + 126 }]}>
          <View style={styles.loadErrorCard}>
            <Text style={styles.loadErrorTitle}>Couldn’t open that transaction</Text>
            <Text style={styles.loadErrorText}>{loadFailed}</Text>
            <Button label="Go back" onPress={goBack} />
          </View>
        </View>
      ) : (
      <ScrollView
        ref={scrollRef}
        style={[styles.scroll, { top: insets.top + 84 }]}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxl + keyboardHeight },
        ]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}>
        <TypeToggle
          value={type}
          onChange={(next) => {
            setType(next);
            setError(null);
          }}
        />

        <AmountCard
          value={amount}
          onChangeText={(next) => {
            setAmount(next);
            setError(null);
          }}
        />

        <View style={styles.categorySection}>
          <View style={styles.categoryHeader}>
            <View style={styles.categoryTitleRow}>
              <Text style={styles.categoryTitle}>Category</Text>
              {type === 'income' ? <Text style={styles.optional}>Optional</Text> : null}
            </View>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Manage categories"
              hitSlop={8}
              activeScale={0.97}
              activeOpacity={0.6}
              onPress={() => router.dismissTo('/categories')}>
              <Text style={styles.manage}>Manage</Text>
            </PressableScale>
          </View>

          {isLoadingCategories ? (
            <CategoryChipsSkeleton />
          ) : (
            <>
              <View style={styles.chips}>
                {categories.map((category) => (
                  <CategoryChip
                    key={category.id}
                    category={category}
                    isSelected={category.id === categoryId}
                    onPress={(selected) => {
                      // Income categories are optional, so tapping the
                      // selected chip again clears it.
                      const isClearing = type === 'income' && selected.id === categoryId;
                      setCategoryId(isClearing ? null : selected.id);
                      setError(null);
                    }}
                  />
                ))}
                <NewCategoryChip onPress={() => setShowCategoryForm(true)} />
              </View>

              {type === 'income' ? (
                <Text style={styles.hint}>Optional — tap a selected category to clear it.</Text>
              ) : null}

              {categoriesError && categories.length === 0 ? (
                <View style={styles.categoriesError}>
                  <Text style={styles.error}>{categoriesError}</Text>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Try loading categories again"
                    hitSlop={8}
                    activeScale={0.97}
                    activeOpacity={0.6}
                    onPress={() => {
                      void refetchCategories();
                    }}>
                    <Text style={styles.manage}>Try again</Text>
                  </PressableScale>
                </View>
              ) : null}
            </>
          )}
        </View>

        <DateField
          value={date}
          onPress={() => {
            setShowDatePicker(true);
          }}
        />

        {isEditing ? null : (
          <RepeatField
            value={repeat}
            onChange={(next) => {
              setRepeat(next);
              setError(null);
            }}
          />
        )}

        <Input
          label="Note"
          icon={StickyNote}
          iconColor={colors.primary}
          value={note}
          onChangeText={(next) => {
            setNote(next);
            setError(null);
          }}
          placeholder="e.g., Lunch with friends (optional)"
          maxLength={120}
          autoCapitalize="sentences"
          returnKeyType="done"
          onFocus={ensureVisible}
        />

        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}

        <Button
          label={saveLabel}
          onPress={() => {
            void handleSave();
          }}
          loading={isSaving}
          rightIcon={<Check size={18} color={colors.white} strokeWidth={2.5} />}
        />
      </ScrollView>
      )}

      <CategoryFormSheet
        visible={showCategoryForm}
        category={null}
        isSaving={isSavingCategory}
        onClose={() => setShowCategoryForm(false)}
        onSubmit={handleCreateCategory}
        onDelete={async () => ({ error: null })}
      />

      <TransactionDatePicker
        visible={showDatePicker}
        value={date}
        onChange={setDate}
        onClose={() => setShowDatePicker(false)}
      />

      {isSaved ? <SaveSuccess onDone={goBack} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  sheetBackground: {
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
  loadState: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  loadErrorCard: {
    width: '100%',
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.pill,
  },
  loadErrorTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  loadErrorText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.micro,
    gap: spacing.lg - 2,
  },
  categorySection: {
    gap: spacing.tight,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  optional: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    overflow: 'hidden',
    borderRadius: radii.pill,
    backgroundColor: colors.pill,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
  manage: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  categoriesError: {
    gap: spacing.xs,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});
