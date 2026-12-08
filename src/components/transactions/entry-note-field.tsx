import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts } from '@/theme';

type EntryNoteFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  onFocus?: () => void;
};

/** The optional note line on the entry slip (Figma node 116:473–475). */
export function EntryNoteField({ value, onChangeText, onFocus }: EntryNoteFieldProps) {
  return (
    <View>
      <Text style={styles.label}>{'NOTE  /  OPTIONAL'}</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        accessibilityLabel="Note, optional"
        placeholder="Add a detail to remember this entry"
        placeholderTextColor={colors.inkFaint}
        selectionColor={colors.ink}
        cursorColor={colors.ink}
        maxLength={120}
        autoCapitalize="sentences"
        returnKeyType="done"
        style={styles.input}
      />

      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.6,
    color: colors.ink,
  },
  input: {
    height: 24,
    marginTop: 10,
    padding: 0,
    fontFamily: fonts.monoRegular,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.ink,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  rule: {
    height: 1,
    marginTop: 4,
    backgroundColor: colors.ledgerRule,
  },
});
