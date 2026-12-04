import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';

type TransactionDatePickerProps = {
  visible: boolean;
  value: Date;
  onChange: (date: Date) => void;
  onClose: () => void;
};

/** Native date dialog on Android, a spinner sheet on iOS. */
export function TransactionDatePicker({
  visible,
  value,
  onChange,
  onClose,
}: TransactionDatePickerProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<Date>(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  if (!visible) return null;

  if (Platform.OS === 'android') {
    return (
      <DateTimePicker
        value={value}
        mode="date"
        display="default"
        onValueChange={(_event, selected) => {
          onChange(selected);
          onClose();
        }}
        onDismiss={onClose}
      />
    );
  }

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
          <View style={styles.header}>
            <Text style={styles.title}>Pick a date</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Done"
              activeScale={0.97}
              activeOpacity={0.6}
              onPress={() => {
                onChange(draft);
                onClose();
              }}>
              <Text style={styles.done}>Done</Text>
            </PressableScale>
          </View>

          <DateTimePicker
            value={draft}
            mode="date"
            display="spinner"
            onValueChange={(_event, selected) => {
              if (selected) setDraft(selected);
            }}
          />
        </View>
      </View>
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
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
  },
  done: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.primary,
  },
});
