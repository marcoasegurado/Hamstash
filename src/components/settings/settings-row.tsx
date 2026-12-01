import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { Skeleton } from '@/components/ui/skeleton';
import { colors, fonts, spacing } from '@/theme';

type SettingsRowProps = {
  icon: LucideIcon;
  title: string;
  /** Smaller line under the title (the current value). */
  value?: string;
  /** Shows a pulsing placeholder instead of the value while it loads. */
  valueLoading?: boolean;
  onPress: () => void;
  /** Red styling for destructive actions such as logging out. */
  tone?: 'default' | 'danger';
  showChevron?: boolean;
  /** Draws the 1px pill divider above the row. */
  showDivider?: boolean;
};

/** Tappable row used in the Settings cards (Figma node 34:45). */
export function SettingsRow({
  icon: Icon,
  title,
  value,
  valueLoading,
  onPress,
  tone = 'default',
  showChevron,
  showDivider,
}: SettingsRowProps) {
  const isDanger = tone === 'danger';
  const withChevron = showChevron ?? !isDanger;

  return (
    <>
      {showDivider ? <View style={styles.divider} /> : null}

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={value ? `${title}, ${value}` : title}
        accessibilityState={{ busy: valueLoading }}
        onPress={onPress}
        activeScale={0.99}
        activeOpacity={0.95}
        style={styles.row}>
        <View style={[styles.iconCircle, isDanger && styles.iconCircleDanger]}>
          <Icon
            size={20}
            color={isDanger ? colors.expense : colors.primary}
            strokeWidth={2}
          />
        </View>

        <View style={styles.texts}>
          <Text style={[styles.title, isDanger && styles.titleDanger]} numberOfLines={1}>
            {title}
          </Text>

          {valueLoading ? (
            <Skeleton width={96} height={12} />
          ) : value ? (
            <Text style={styles.value} numberOfLines={1}>
              {value}
            </Text>
          ) : null}
        </View>

        {withChevron ? (
          <ChevronRight size={18} color={colors.placeholder} strokeWidth={2} />
        ) : null}
      </PressableScale>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  iconCircleDanger: {
    backgroundColor: colors.expenseTint,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  titleDanger: {
    color: colors.expense,
  },
  value: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.pill,
  },
});
