import { Wallet } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { colors, fonts, radii, shadows, spacing } from '@/theme';

type AllowancePromptProps = {
  onPress: () => void;
};

/** Friendly nudge shown on Home until an allowance is saved. */
export function AllowancePrompt({ onPress }: AllowancePromptProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconCircle}>
        <Wallet size={22} color={colors.primary} strokeWidth={2} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.title}>Set up your allowance</Text>
        <Text style={styles.text}>
          Add your allowance amount and next date so Hamstash can show how much is left.
        </Text>
      </View>

      <Button label="Set allowance" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  texts: {
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
  },
  text: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
