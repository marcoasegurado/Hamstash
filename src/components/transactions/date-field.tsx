import { Calendar, ChevronDown } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatTransactionDate } from '@/lib/dates';
import { colors, fonts, layout, radii, spacing } from '@/theme';

type DateFieldProps = {
  value: Date;
  onPress: () => void;
};

/** Date picker trigger styled like the other inputs (Figma node 27:89). */
export function DateField({ value, onPress }: DateFieldProps) {
  const label = formatTransactionDate(value);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Date</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Date, ${label}`}
        onPress={onPress}
        style={({ pressed }) => [styles.input, pressed && styles.pressed]}>
        <Calendar size={20} color={colors.primary} strokeWidth={2} />
        <Text style={styles.value} numberOfLines={1}>
          {label}
        </Text>
        <ChevronDown size={20} color={colors.placeholder} strokeWidth={2} />
      </Pressable>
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
  value: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  pressed: {
    opacity: 0.85,
  },
});
