import { Calendar, ChevronDown } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { formatTransactionDate } from '@/lib/dates';
import { colors, fonts, layout, radii, spacing } from '@/theme';

type DateFieldProps = {
  value: Date;
  onPress: () => void;
  /** Field label; defaults to "Date". */
  label?: string;
  /** `sheet` matches the Recurring edit sheet instead of the Add form. */
  variant?: 'field' | 'sheet';
};

/** Date picker trigger styled like the other inputs (Figma node 27:89). */
export function DateField({ value, onPress, label = 'Date', variant = 'field' }: DateFieldProps) {
  const isSheet = variant === 'sheet';
  const valueLabel = formatTransactionDate(value);

  return (
    <View style={styles.field}>
      <Text style={[styles.label, isSheet && styles.labelSheet]}>{label}</Text>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${valueLabel}`}
        onPress={onPress}
        activeScale={0.99}
        style={[styles.input, isSheet && styles.inputSheet]}>
        <Calendar size={20} color={colors.primary} strokeWidth={2} />
        <Text style={[styles.value, isSheet && styles.valueSheet]} numberOfLines={1}>
          {valueLabel}
        </Text>
        <ChevronDown size={20} color={colors.placeholder} strokeWidth={2} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primaryDark,
  },
  labelSheet: {
    fontFamily: fonts.semiBold,
    color: colors.textMuted,
  },
  input: {
    height: layout.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
  },
  inputSheet: {
    borderWidth: 1,
    borderColor: colors.pill,
  },
  value: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  valueSheet: {
    fontFamily: fonts.semiBold,
  },
});
