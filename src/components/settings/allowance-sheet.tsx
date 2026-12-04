import { Wallet, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DateField } from '@/components/transactions/date-field';
import { TransactionDatePicker } from '@/components/transactions/date-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { SaveAllowanceInput, SaveAllowanceResult } from '@/hooks/use-allowance';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { parseDateOnly, toDateOnly } from '@/lib/dates';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Allowance } from '@/types/models';

type AllowanceSheetProps = {
  visible: boolean;
  /** The current allowance, or `null` when none has been set yet. */
  allowance: Allowance | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: SaveAllowanceInput) => Promise<SaveAllowanceResult>;
};

type OpenPicker = 'received' | 'next' | null;

/** Bottom sheet for setting the allowance amount and its dates (Step 11). */
export function AllowanceSheet({
  visible,
  allowance,
  isSaving,
  onClose,
  onSubmit,
}: AllowanceSheetProps) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();

  const [amount, setAmount] = useState('');
  const [receivedDate, setReceivedDate] = useState(() => new Date());
  const [nextDate, setNextDate] = useState(() => new Date());
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null);
  const [error, setError] = useState<string | null>(null);

  // Refill the form each time the sheet opens with the saved allowance.
  useEffect(() => {
    if (!visible) return;

    const today = new Date();
    const inAWeek = new Date(today);
    inAWeek.setDate(inAWeek.getDate() + 7);

    setAmount(allowance ? Number(allowance.amount).toFixed(2) : '');
    setReceivedDate(allowance ? parseDateOnly(allowance.received_date) : today);
    setNextDate(allowance ? parseDateOnly(allowance.next_date) : inAWeek);
    setOpenPicker(null);
    setError(null);
  }, [visible, allowance]);

  async function handleSubmit() {
    if (isSaving) return;

    setError(null);

    const parsedAmount = Number(amount.replace(',', '.'));
    if (!amount.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an allowance greater than zero.');
      return;
    }

    if (toDateOnly(nextDate) < toDateOnly(receivedDate)) {
      setError('The next allowance date must be on or after the received date.');
      return;
    }

    const result = await onSubmit({
      amount: parsedAmount,
      receivedDate: toDateOnly(receivedDate),
      nextDate: toDateOnly(nextDate),
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  }

  return (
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
          accessibilityLabel="Close the allowance form"
          onPress={onClose}
        />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
          <View style={styles.handle} />

          <View style={styles.titleRow}>
            <Text style={styles.title}>Allowance</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              onPress={onClose}
              activeScale={0.97}
              activeOpacity={0.7}
              style={styles.close}>
              <X size={18} color={colors.textMuted} strokeWidth={2.25} />
            </PressableScale>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Text style={styles.hint}>
              Expenses from the received date count against this allowance. The next date powers
              the days-to-go pill on Home.
            </Text>

            <Input
              label="Allowance amount"
              icon={Wallet}
              value={amount}
              onChangeText={(next) => {
                setAmount(next);
                setError(null);
              }}
              placeholder="e.g. 2000"
              keyboardType="decimal-pad"
              maxLength={12}
              returnKeyType="done"
            />

            <DateField
              label="Received date"
              value={receivedDate}
              onPress={() => setOpenPicker('received')}
            />

            <DateField
              label="Next allowance date"
              value={nextDate}
              onPress={() => setOpenPicker('next')}
            />

            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}

            <Button
              label="Save allowance"
              onPress={() => {
                void handleSubmit();
              }}
              loading={isSaving}
            />
          </ScrollView>
        </View>
      </View>

      <TransactionDatePicker
        visible={openPicker === 'received'}
        value={receivedDate}
        onChange={setReceivedDate}
        onClose={() => setOpenPicker(null)}
      />

      <TransactionDatePicker
        visible={openPicker === 'next'}
        value={nextDate}
        onChange={setNextDate}
        onClose={() => setOpenPicker(null)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  titleRow: {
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
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});
