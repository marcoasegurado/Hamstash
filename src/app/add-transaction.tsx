import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryFormSheet } from '@/components/categories/category-form-sheet';
import { useToast } from '@/components/feedback/toast-provider';
import { AddTransactionHeader } from '@/components/transactions/add-transaction-header';
import { AmountCard } from '@/components/transactions/amount-card';
import { CategoryChip, NewCategoryChip } from '@/components/transactions/category-chip';
import { EntryDateField } from '@/components/transactions/entry-date-field';
import { EntryNoteField } from '@/components/transactions/entry-note-field';
import { EntryRepeatField } from '@/components/transactions/entry-repeat-field';
import { TransactionDatePicker } from '@/components/transactions/date-picker';
import {
  CategoryChipsSkeleton,
  TransactionFormSkeleton,
} from '@/components/transactions/transaction-form-skeleton';
import { TypeToggle } from '@/components/transactions/type-toggle';
import { PressableScale } from '@/components/ui/pressable-scale';
import { PageTransition } from '@/components/ui/page-transition';
import { useAuth } from '@/hooks/use-auth';
import { useCategories, type CategoryInput } from '@/hooks/use-categories';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useKeyboardVisibleField } from '@/hooks/use-keyboard-visible-field';
import { useTransactions } from '@/hooks/use-transactions';
import { fetchCategoryMonthSpent } from '@/lib/category-spending';
import { formatLedgerMonth, formatToastDay, parseDateOnly, toDateOnly } from '@/lib/dates';
import { formatCurrency } from '@/lib/formatters';
import { colors, fonts } from '@/theme';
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
  const { addTransaction, updateTransaction, getTransaction, deleteTransaction, isSaving } =
    useTransactions();
  const { showSavedToast } = useToast();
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

    // Show the saved slip over the bottom nav, then head back.
    Keyboard.dismiss();

    const categoryName = categories.find((item) => item.id === categoryId)?.name ?? null;
    const subject = (note.trim() || categoryName || (type === 'expense' ? 'Expense' : 'Income'))
      .slice(0, 22);
    const verb = isEditing ? 'updated' : type === 'expense' ? 'saved' : 'added';
    const savedId = result.transaction?.id;
    const onUndo =
      !isEditing && repeat === 'never' && savedId
        ? () => {
            void deleteTransaction(savedId).then((undo) => {
              if (undo.error) Alert.alert('Could not undo the entry', undo.error);
            });
          }
        : undefined;

    // Without a connection the entry waits on the phone and syncs later.
    const detail = `${(categoryName ?? (type === 'expense' ? 'Expense' : 'Income')).toUpperCase()}  ·  ${formatToastDay(date)}${
      result.queued ? '  ·  PENDING SYNC' : ''
    }`;

    showSavedToast({
      type,
      title: `${subject} ${verb}`,
      detail,
      amount: `${type === 'expense' ? '−' : '+'}${formatCurrency(parsedAmount)}`,
      onUndo,
    });

    goBack();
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

  const saveLabel = isSaving
    ? 'POSTING…'
    : isEditing
      ? 'SAVE CHANGES'
      : type === 'expense'
        ? 'POST EXPENSE'
        : 'POST INCOME';

  return (
    <PageTransition style={styles.root}>
      <StatusBar style="dark" />

      <View
        style={[styles.marginLine, styles.marginLeft, { top: insets.top + 16 }]}
        pointerEvents="none"
      />
      <View
        style={[styles.marginLine, styles.marginRight, { top: insets.top + 16 }]}
        pointerEvents="none"
      />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 28 + keyboardHeight,
          },
        ]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}>
        <AddTransactionHeader
          onBack={goBack}
          eyebrow={isEditing ? 'THE LARDER  /  EDIT ENTRY' : 'THE LARDER  /  NEW ENTRY'}
          title={isEditing ? 'Edit the entry' : 'Add to the ledger'}
          stamp={isEditing ? 'ENTRY  /  EDIT' : 'ENTRY  /  01'}
        />

        {isLoadingTransaction ? (
          <TransactionFormSkeleton />
        ) : loadFailed ? (
          <View style={styles.loadErrorCard}>
            <Text style={styles.loadErrorTitle}>Couldn’t open that transaction</Text>
            <Text style={styles.loadErrorText}>{loadFailed}</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Go back"
              activeScale={0.99}
              activeOpacity={0.85}
              onPress={goBack}
              style={styles.loadErrorButton}>
              <Text style={styles.loadErrorButtonLabel}>GO BACK</Text>
            </PressableScale>
          </View>
        ) : (
          <>
            <View style={styles.toggle}>
              <TypeToggle
                value={type}
                onChange={(next) => {
                  setType(next);
                  setError(null);
                }}
              />
            </View>

            <View style={styles.amount}>
              <AmountCard
                type={type}
                value={amount}
                onChangeText={(next) => {
                  setAmount(next);
                  setError(null);
                }}
                onFocus={ensureVisible}
              />
            </View>

            <View style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <Text style={styles.categoryTitle}>CATEGORY</Text>

                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel="Manage categories"
                  hitSlop={8}
                  activeScale={0.97}
                  activeOpacity={0.6}
                  onPress={() => router.dismissTo('/categories')}>
                  <Text style={styles.manage}>MANAGE</Text>
                </PressableScale>
              </View>

              <View style={styles.categoryRule} />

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
                    <Text style={styles.hint}>
                      Optional — tap a selected category to clear it.
                    </Text>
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
                        <Text style={styles.manage}>TRY AGAIN</Text>
                      </PressableScale>
                    </View>
                  ) : null}
                </>
              )}
            </View>

            <View style={styles.dateField}>
              <EntryDateField
                value={date}
                onPress={() => {
                  setShowDatePicker(true);
                }}
              />
            </View>

            {isEditing ? null : (
              <View style={styles.repeatField}>
                <EntryRepeatField
                  value={repeat}
                  onChange={(next) => {
                    setRepeat(next);
                    setError(null);
                  }}
                />
              </View>
            )}

            <View style={styles.noteField}>
              <EntryNoteField
                value={note}
                onChangeText={(next) => {
                  setNote(next);
                  setError(null);
                }}
                onFocus={ensureVisible}
              />
            </View>

            <Text style={styles.meta}>
              {`THIS ENTRY WILL BE ADDED TO YOUR ${formatLedgerMonth(date)} LEDGER`}
            </Text>

            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={saveLabel}
              accessibilityState={{ busy: isSaving, disabled: isSaving }}
              disabled={isSaving}
              activeScale={0.99}
              activeOpacity={0.85}
              onPress={() => {
                void handleSave();
              }}
              style={[styles.primary, isSaving && styles.primaryBusy]}>
              <Text style={styles.primaryLabel}>{saveLabel}</Text>
              <Check size={19} color={colors.paper} strokeWidth={2.5} />
            </PressableScale>
          </>
        )}
      </ScrollView>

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
    </PageTransition>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  marginLine: {
    position: 'absolute',
    bottom: 16,
    width: 1,
    backgroundColor: colors.ledgerMargin,
  },
  marginLeft: {
    left: 13,
  },
  marginRight: {
    right: 14,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  toggle: {
    marginTop: 8,
  },
  amount: {
    marginTop: 20,
  },
  categorySection: {
    marginTop: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  categoryTitle: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 14,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  manage: {
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 13,
    letterSpacing: 0.45,
    color: colors.inkMuted,
  },
  categoryRule: {
    height: 1,
    marginTop: 5,
    backgroundColor: colors.ledgerRule,
  },
  chips: {
    marginTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 4,
    rowGap: 6,
  },
  hint: {
    marginTop: 8,
    fontFamily: fonts.monoRegular,
    fontSize: 8,
    lineHeight: 12,
    color: colors.inkMuted,
  },
  categoriesError: {
    marginTop: 8,
    gap: 4,
  },
  dateField: {
    marginTop: 22,
  },
  repeatField: {
    marginTop: 17,
  },
  noteField: {
    marginTop: 26,
  },
  meta: {
    marginTop: 60,
    fontFamily: fonts.monoRegular,
    fontSize: 7.2,
    lineHeight: 11,
    letterSpacing: 0.1,
    color: colors.inkMuted,
  },
  error: {
    marginTop: 10,
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 12,
    color: colors.moneyOut,
  },
  primary: {
    height: 56,
    marginTop: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.moss,
  },
  primaryBusy: {
    opacity: 0.72,
  },
  primaryLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 1,
    color: colors.paper,
  },
  loadErrorCard: {
    marginTop: 40,
    gap: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.ledgerRule,
  },
  loadErrorTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  loadErrorText: {
    fontFamily: fonts.monoRegular,
    fontSize: 9,
    lineHeight: 14,
    color: colors.inkMuted,
  },
  loadErrorButton: {
    height: 44,
    marginTop: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.moss,
  },
  loadErrorButtonLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.paper,
  },
});
