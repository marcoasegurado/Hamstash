import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';

type SettingsPreferenceRowProps = {
  /** "01" — the small number left of the rule. */
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
  /** Omit for a row whose trailing control is a switch. */
  onPress?: () => void;
  /** Replaces the chevron, e.g. a Switch or a time value. */
  trailing?: ReactNode;
  /** A short value shown just before the chevron. */
  value?: string;
};

/**
 * Numbered preference row from the Keeper's Record (Figma node 118:543). The
 * number, hairline rule and muted glyph keep the ledger rhythm.
 */
export function SettingsPreferenceRow({
  number,
  icon: Icon,
  title,
  description,
  onPress,
  trailing,
  value,
}: SettingsPreferenceRowProps) {
  const content = (
    <>
      <Text style={styles.number}>{number}</Text>
      <View style={styles.rule} />
      <View style={styles.iconBox}>
        <Icon size={20} color={colors.glyphEdit} strokeWidth={2} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {description}
        </Text>
      </View>

      <View style={styles.trailing}>
        {value ? (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        ) : null}
        {trailing ?? (onPress ? <Text style={styles.chevron}>›</Text> : null)}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      activeScale={0.99}
      activeOpacity={0.7}
      style={styles.row}>
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  number: {
    width: 22,
    alignSelf: 'flex-start',
    marginTop: 8,
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.4,
    color: colors.inkMuted,
  },
  rule: {
    width: 1,
    height: 42,
    marginLeft: 7,
    backgroundColor: colors.ledgerRule,
  },
  iconBox: {
    width: 22,
    height: 22,
    marginLeft: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
    marginLeft: 7,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 14,
    lineHeight: 18,
    color: colors.ink,
  },
  description: {
    marginTop: 2,
    fontFamily: fonts.monoRegular,
    fontSize: 8,
    lineHeight: 12,
    color: colors.inkMuted,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 8,
  },
  value: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.3,
    color: colors.inkMuted,
  },
  chevron: {
    width: 16,
    textAlign: 'right',
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
  },
});
