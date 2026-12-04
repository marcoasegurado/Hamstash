import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, layout, radii, spacing } from '@/theme';

type InputProps = TextInputProps & {
  label: string;
  icon: LucideIcon;
  isPassword?: boolean;
  error?: string;
  /** Override the leading icon colour (defaults to placeholder / primary on focus). */
  iconColor?: string;
};

export function Input({ label, icon: Icon, isPassword, error, iconColor, ...props }: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const showToggle = Boolean(isPassword);
  const borderColor = error ? colors.expense : isFocused ? colors.primary : colors.border;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputRow, { borderColor }]}>
        <Icon
          size={20}
          color={iconColor ?? (isFocused ? colors.primary : colors.placeholder)}
          strokeWidth={2}
        />

        <TextInput
          {...props}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          secureTextEntry={isPassword && !isPasswordVisible}
          style={styles.input}
          onFocus={(event) => {
            setIsFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            props.onBlur?.(event);
          }}
        />

        {showToggle ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            hitSlop={8}
            activeScale={0.9}
            activeOpacity={0.6}
            onPress={() => setIsPasswordVisible((visible) => !visible)}>
            {isPasswordVisible ? (
              <EyeOff size={20} color={colors.placeholder} strokeWidth={2} />
            ) : (
              <Eye size={20} color={colors.placeholder} strokeWidth={2} />
            )}
          </PressableScale>
        ) : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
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
  inputRow: {
    height: layout.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.inputBg,
    borderWidth: 1.5,
    borderRadius: radii.md,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.expense,
  },
});
