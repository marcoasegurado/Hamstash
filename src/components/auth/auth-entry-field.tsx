import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';

type AuthEntryFieldProps = Omit<TextInputProps, 'style'> & {
  /** The tiny ledger number beside the field, e.g. "01". */
  index: string;
  label: string;
  isPassword?: boolean;
  hasError?: boolean;
};

/**
 * The ruled entry line from Login v3 (Figma node 121:538). A tiny index, a
 * vertical divider, a mono label and the value sitting on an ink baseline.
 */
export function AuthEntryField({
  index,
  label,
  isPassword = false,
  hasError = false,
  secureTextEntry,
  ...props
}: AuthEntryFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.index}>{index}</Text>
      <View style={styles.divider} />

      <View style={styles.box}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        <TextInput
          {...props}
          style={styles.input}
          accessibilityLabel={props.accessibilityLabel ?? label}
          placeholderTextColor={colors.inkFaint}
          selectionColor={colors.moss}
          cursorColor={colors.moss}
          secureTextEntry={isPassword ? !isVisible : secureTextEntry}
        />
      </View>

      {isPassword ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
          hitSlop={8}
          activeScale={0.9}
          activeOpacity={0.6}
          onPress={() => setIsVisible((visible) => !visible)}
          style={styles.eye}>
          {isVisible ? (
            <EyeOff size={18} color={colors.ink} strokeWidth={1.6} />
          ) : (
            <Eye size={18} color={colors.ink} strokeWidth={1.6} />
          )}
        </PressableScale>
      ) : null}

      <View style={[styles.baseline, hasError && styles.baselineError]} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    position: 'relative',
    height: 64,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  index: {
    width: 29,
    marginTop: 22,
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.3,
    color: colors.inkMuted,
  },
  divider: {
    width: 1,
    height: 37,
    marginTop: 13,
    backgroundColor: colors.ledgerRule,
  },
  box: {
    flex: 1,
    minWidth: 0,
    paddingTop: 7,
    paddingRight: 8,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 7.5,
    lineHeight: 10,
    letterSpacing: 0.65,
    color: colors.inkMuted,
  },
  input: {
    height: 22,
    marginTop: 3,
    padding: 0,
    fontFamily: fonts.displaySemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.ink,
  },
  eye: {
    width: 22,
    height: 22,
    marginTop: 21,
    marginRight: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  baseline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: colors.ink,
  },
  baselineError: {
    backgroundColor: colors.moneyOut,
  },
});
