import { Calendar, ChevronDown } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { formatEntryDate } from '@/lib/dates';
import { colors, fonts } from '@/theme';

type EntryDateFieldProps = {
  value: Date;
  onPress: () => void;
};

/** The ruled date line on the entry slip (Figma node 116:457–461). */
export function EntryDateField({ value, onPress }: EntryDateFieldProps) {
  const label = formatEntryDate(value);

  return (
    <View>
      <Text style={styles.label}>DATE</Text>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Date, ${label}`}
        onPress={onPress}
        activeScale={0.99}
        activeOpacity={0.65}
        style={styles.row}>
        <Text style={styles.value} numberOfLines={1}>
          {label}
        </Text>

        <View style={styles.icons} pointerEvents="none">
          <Calendar size={16} color={colors.inkMuted} strokeWidth={1.8} />
          <ChevronDown size={16} color={colors.ink} strokeWidth={1.8} />
        </View>
      </PressableScale>

      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  row: {
    height: 36,
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    flex: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.ink,
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rule: {
    height: 1,
    marginTop: 3,
    backgroundColor: colors.ledgerRule,
  },
});
