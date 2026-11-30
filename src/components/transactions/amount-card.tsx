import { useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radii, shadows, spacing } from '@/theme';

type AmountCardProps = {
  value: string;
  onChangeText: (value: string) => void;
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

/** Big centered amount input (Figma node 27:25). */
export function AmountCard({ value, onChangeText }: AmountCardProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  // Grow with the text so the ₱ sign and digits stay centered together.
  const inputWidth = Math.min(260, Math.max(110, value.length * 27 + 20));

  function handleBlur() {
    if (!value || value.endsWith('.')) return;

    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) {
      const formatted = parsed.toFixed(2);
      if (formatted !== value) onChangeText(formatted);
    }
  }

  return (
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      style={styles.card}>
      <Text style={styles.label}>How much?</Text>

      <View style={styles.row}>
        <Text style={styles.currency}>₱</Text>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={(next) => onChangeText(sanitizeAmount(next))}
          onBlur={handleBlur}
          accessibilityLabel="Amount"
          placeholder="0.00"
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          maxLength={12}
          selectTextOnFocus
          allowFontScaling={false}
          style={[styles.input, { width: inputWidth }]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.micro,
  },
  currency: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 38,
    color: colors.primary,
  },
  input: {
    height: 58,
    padding: 0,
    fontFamily: fonts.bold,
    fontSize: 44,
    lineHeight: 52,
    color: colors.text,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
