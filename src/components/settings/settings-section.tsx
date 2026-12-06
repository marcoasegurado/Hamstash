import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

type SettingsSectionProps = {
  /** "01", "02", … */
  number: string;
  title: string;
  children: ReactNode;
};

/** A numbered section of the Keeper's Record (Figma node 118:482 etc.). */
export function SettingsSection({ number, title, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.label} numberOfLines={1}>
        {`${number}  /  ${title}`}
      </Text>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 18,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  body: {
    marginTop: 8,
  },
});
