import { Ban, Check, ChevronDown, Trash, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryIcon } from '@/components/categories/category-icon';
import { CategoryPickerModal } from '@/components/recurring/category-picker-modal';
import { DateField } from '@/components/transactions/date-field';
import { TransactionDatePicker } from '@/components/transactions/date-picker';
import { Button } from '@/components/ui/button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { RepeatField } from '@/components/ui/repeat-field';
import type { RecurringInput } from '@/hooks/use-recurring-transactions';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { parseDateOnly, toDateOnly } from '@/lib/dates';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category, RecurringFrequency, RecurringTransaction } from '@/types/models';

type RecurringEditSheetProps = {
  visible: boolean;
  item: RecurringTransaction | null;
  categories: Category[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (id: string, input: RecurringInput) => Promise<{ error: string | null }>;
  onDelete: (id: string) => Promise<{ error: string | null }>;
};

/** Bottom sheet for editing one schedule (Figma node 73:308). */
export function RecurringEditSheet({
  visible,
  item,
  categories,
  isSaving,
  onClose,
  onSave,
  onDelete,
}: RecurringEditSheetProps) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<RecurringFrequency>('weekly');
  const [nextRunDate, setNextRunDate] = useState(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refill the form each time a different schedule is opened.
  useEffect(() => {
    if (!visible || !item) return;

    setAmount(Number(item.amount).toFixed(2));
    setCategoryId(item.category_id);
    setFrequency(item.frequency);
    setNextRunDate(parseDateOnly(item.next_run_date));
    setShowDatePicker(false);
    setShowCategoryPicker(false);
    setError(null);
  }, [visible, item]);

  if (!item) return null;

  const selectedCategory = categories.find((category) => category.id === categoryId) ?? null;
  const allowNoCategory = item.type === 'income';

  async function handleSave() {
    if (isSaving || !item) return;

    setError(null);

    const parsedAmount = Number(amount.replace(',', '.'));
    if (!amount.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }

    if (item.type === 'expense' && !categoryId) {
      setError('Pick a category for this expense.');
      return;
    }

    const result = await onSave(item.id, {
      amount: parsedAmount,
      categoryId,
      frequency,
      nextRunDate: toDateOnly(nextRunDate),
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  }

  function confirmDelete() {
    if (!item) return;

    const title = item.note?.trim() || 'this recurring transaction';
    Alert.alert(
      'Delete recurring transaction?',
      `Future “${title}” transactions will stop. Transactions already saved stay in your history.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void onDelete(item.id).then((result) => {
              if (result.error) {
                setError(result.error);
                return;
              }
              onClose();
            });
          },
        },
      ],
    );
  }

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={onClose}>
        <View style={[styles.backdrop, { paddingBottom: keyboardHeight }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Close the recurring edit sheet"
            onPress={onClose}
          />

          <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xxxl }]}>
            <View style={styles.handleRow}>
              <View style={styles.handle} />
            </View>

            <View style={styles.header}>
              <Text style={styles.title}>Edit recurring</Text>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={8}
                onPress={onClose}
                activeScale={0.94}
                style={styles.close}>
                <X size={18} color={colors.textMuted} strokeWidth={2.25} />
              </PressableScale>
            </View>

            <ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Amount</Text>
                <View style={styles.inputRow}>
                  <Text style={styles.currency}>₱</Text>
                  <TextInput
                    value={amount}
                    onChangeText={(next) => {
                      setAmount(next.replace(/[^0-9.]/g, ''));
                      setError(null);
                    }}
                    accessibilityLabel="Amount"
                    placeholder="0.00"
                    placeholderTextColor={colors.placeholder}
                    selectionColor={colors.primary}
                    keyboardType="decimal-pad"
                    inputMode="decimal"
                    maxLength={12}
                    returnKeyType="done"
                    style={styles.amountInput}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Category</Text>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={
                    selectedCategory ? `Category, ${selectedCategory.name}` : 'Pick a category'
                  }
                  onPress={() => setShowCategoryPicker(true)}
                  activeScale={0.99}
                  style={styles.inputRow}>
                  {selectedCategory ? (
                    <CategoryIcon
                      icon={selectedCategory.icon}
                      color={selectedCategory.color ?? colors.textMuted}
                      size="picker"
                    />
                  ) : (
                    <View style={[styles.noneIcon, { backgroundColor: colors.pill }]}>
                      <Ban size={18} color={colors.textMuted} strokeWidth={2} />
                    </View>
                  )}
                  <Text style={styles.inputText} numberOfLines={1}>
                    {selectedCategory?.name ?? (allowNoCategory ? 'No category' : 'Pick a category')}
                  </Text>
                  <ChevronDown size={20} color={colors.placeholder} strokeWidth={2} />
                </PressableScale>
              </View>

              <RepeatField
                value={frequency}
                onChange={(next) => {
                  if (next !== 'never') setFrequency(next);
                }}
                variant="sheet"
              />

              <DateField
                label="Next run date"
                variant="sheet"
                value={nextRunDate}
                onPress={() => setShowDatePicker(true)}
              />

              {error ? (
                <Text style={styles.error} accessibilityLiveRegion="polite">
                  {error}
                </Text>
              ) : null}

              <View style={styles.actions}>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel="Delete recurring transaction"
                  disabled={isSaving}
                  onPress={confirmDelete}
                  activeScale={0.98}
                  style={styles.deleteButton}>
                  <Trash size={18} color={colors.expense} strokeWidth={2} />
                  <Text style={styles.deleteLabel}>Delete</Text>
                </PressableScale>

                <Button
                  label="Save changes"
                  onPress={() => {
                    void handleSave();
                  }}
                  loading={isSaving}
                  rightIcon={<Check size={18} color={colors.white} strokeWidth={2.5} />}
                  style={styles.saveButton}
                />
              </View>
            </ScrollView>
          </View>
        </View>

        <TransactionDatePicker
          visible={showDatePicker}
          value={nextRunDate}
          onChange={setNextRunDate}
          onClose={() => setShowDatePicker(false)}
        />
      </Modal>

      <CategoryPickerModal
        visible={showCategoryPicker}
        categories={categories}
        selectedId={categoryId}
        allowNone={allowNoCategory}
        onSelect={(selectedId) => {
          setCategoryId(selectedId);
          setShowCategoryPicker(false);
          setError(null);
        }}
        onClose={() => setShowCategoryPicker(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlayStrong,
  },
  sheet: {
    maxHeight: '92%',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
  },
  handleRow: {
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.handle,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  content: {
    gap: 14,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  field: {
    gap: spacing.sm,
  },
  fieldLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  inputRow: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.pill,
    borderRadius: radii.md,
  },
  currency: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.primary,
  },
  amountInput: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.text,
  },
  noneIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputText: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  deleteButton: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    backgroundColor: colors.expenseTint,
  },
  deleteLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.expense,
  },
  saveButton: {
    flex: 1,
  },
});
