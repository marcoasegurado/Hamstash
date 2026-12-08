import { useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts } from '@/theme';
import type { TransactionType } from '@/types/models';

type AmountCardProps = {
  value: string;
  onChangeText: (value: string) => void;
  type: TransactionType;
  onFocus?: () => void;
};

/** Keeps digits and a single dot with at most two decimals. */
function sanitizeAmount(value: string): string {
  const cleaned = value.replace(/,/g, '.').replace(/[^0-9.]/g, '');
  if (!cleaned) return '';

  const [whole = '', ...rest] = cleaned.split('.');
  const wholePart = whole.slice(0, 9).replace(/^0+(?=\d)/, '');
  if (rest.length === 0) return wholePart;

  const decimals = rest.join('').slice(0, 2);
  return `${wholePart === '' ? '0' : wholePart}.${decimals}`;
}

/** The big ruled amount line on the entry slip (Figma node 116:414–419). */
export function AmountCard({ value, onChangeText, type, onFocus }: AmountCardProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const accent = type === 'expense' ? colors.moneyOut : colors.moss;

  // Keep the ₱, the digits and the cents suffix close together as the number grows.
  const inputWidth = Math.min(244, Math.max(42, value.length * 33));
  const showsCents = !value.includes('.');

  return (
    <View>
      <Text style={styles.label}>{'AMOUNT  /  PHP'}</Text>

      <Pressable
        accessible={false}
        onPress={() => inputRef.current?.focus()}
        style={styles.row}>
        <Text style={[styles.currency, { color: accent }]} allowFontScaling={false}>
          ₱
        </Text>

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={(next) => onChangeText(sanitizeAmount(next))}
          onFocus={onFocus}
          accessibilityLabel="Amount"
          placeholder="0"
          placeholderTextColor={colors.inkFaint}
          selectionColor={accent}
          cursorColor={accent}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          maxLength={12}
          allowFontScaling={false}
          style={[styles.input, { width: inputWidth }]}
        />

        {showsCents ? (
          <Text style={styles.cents} allowFontScaling={false}>
            .00
          </Text>
        ) : null}
      </Pressable>

      <View style={styles.baseline} />
      <Text style={styles.hint}>ENTER THE FULL TRANSACTION AMOUNT</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.inkMuted,
  },
  row: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  currency: {
    marginBottom: 12,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 42,
  },
  input: {
    height: 68,
    padding: 0,
    fontFamily: fonts.display,
    fontSize: 54,
    lineHeight: 64,
    letterSpacing: -1.2,
    color: colors.ink,
    includeFontPadding: false,
    textAlignVertical: 'bottom',
  },
  cents: {
    marginBottom: 13,
    marginLeft: 2,
    fontFamily: fonts.mono,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  },
  baseline: {
    height: 1,
    backgroundColor: colors.ink,
    marginTop: 2,
  },
  hint: {
    marginTop: 6,
    fontFamily: fonts.monoRegular,
    fontSize: 7.5,
    lineHeight: 11,
    letterSpacing: 0.25,
    color: colors.inkMuted,
  },
});
