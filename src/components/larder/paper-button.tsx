import { StyleSheet, Text } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';

type PaperButtonProps = {
  label: string;
  onPress: () => void;
};

/** Hard-edged ink button used by the Larder error, prompt and empty states. */
export function PaperButton({ label, onPress }: PaperButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      activeScale={0.98}
      activeOpacity={0.85}
      style={styles.button}>
      <Text style={styles.label}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  label: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.paper,
  },
});
