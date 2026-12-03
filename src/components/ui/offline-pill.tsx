import { WifiOff } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '@/theme';

type OfflinePillProps = {
  /** Shown next to the icon; defaults to the standard message. */
  label?: string;
};

/** Marks numbers that came from the offline cache instead of the server. */
export function OfflinePill({ label = 'Offline · showing saved data' }: OfflinePillProps) {
  return (
    <View style={styles.pill} accessibilityRole="text">
      <WifiOff size={13} color={colors.primaryDark} strokeWidth={2} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.tight,
    backgroundColor: colors.pill,
    borderRadius: radii.pill,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.primaryDark,
  },
});
