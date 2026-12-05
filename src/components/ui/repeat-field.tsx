import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';
import type { RepeatChoice } from '@/types/models';

const LABELS: Record<RepeatChoice, string> = {
  never: 'Never',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

const ALL_OPTIONS: RepeatChoice[] = ['never', 'weekly', 'monthly'];
const SCHEDULE_OPTIONS: RepeatChoice[] = ['weekly', 'monthly'];

type RepeatFieldProps = {
  value: RepeatChoice;
  onChange: (value: RepeatChoice) => void;
  /** `field` matches Add transaction; `sheet` matches the Recurring edit sheet. */
  variant?: 'field' | 'sheet';
  /** Defaults to Never / Weekly / Monthly. The edit sheet only shows schedules. */
  options?: RepeatChoice[];
};

/** Repeat choice chips shared by Add transaction and the Recurring edit sheet. */
export function RepeatField({
  value,
  onChange,
  variant = 'field',
  options,
}: RepeatFieldProps) {
  const isSheet = variant === 'sheet';
  const choices = options ?? (isSheet ? SCHEDULE_OPTIONS : ALL_OPTIONS);

  return (
    <View style={styles.field}>
      <Text style={[styles.label, isSheet && styles.labelSheet]}>Repeat</Text>

      <View style={styles.options}>
        {choices.map((choice) => {
          const isSelected = choice === value;

          return (
            <PressableScale
              key={choice}
              accessibilityRole="button"
              accessibilityLabel={
                choice === 'never' ? 'Repeat never' : `Repeat ${LABELS[choice].toLowerCase()}`
              }
              accessibilityState={{ selected: isSelected }}
              onPress={() => onChange(choice)}
              activeScale={0.96}
              activeOpacity={0.9}
              style={[
                styles.option,
                isSheet ? styles.optionSheet : styles.optionField,
                isSelected && styles.optionSelected,
              ]}>
              <Text
                style={[
                  styles.optionLabel,
                  isSheet && !isSelected && styles.optionLabelSheet,
                  isSelected && styles.optionLabelSelected,
                ]}>
                {LABELS[choice]}
              </Text>
            </PressableScale>
          );
        })}
      </View>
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
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.tight,
  },
  option: {
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
    backgroundColor: colors.white,
  },
  optionField: {
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSheet: {
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.pill,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  optionLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 17,
    color: colors.primary,
  },
  optionLabelSheet: {
    fontFamily: fonts.semiBold,
  },
  optionLabelSelected: {
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});
