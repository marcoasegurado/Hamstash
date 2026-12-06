import { StyleSheet, Text, View } from 'react-native';

import { MoodMascot } from '@/components/larder/mood-mascot';
import { colors, fonts } from '@/theme';

type SettingsAccountCardProps = {
  /** `@username` for new accounts, the account email for older ones. */
  accountLabel: string;
};

/** The keeper's identity strip (Figma node 118:483–486). */
export function SettingsAccountCard({ accountLabel }: SettingsAccountCardProps) {
  return (
    <View>
      <View style={styles.row}>
        <View style={styles.avatarGround} accessibilityElementsHidden>
          <MoodMascot mood="happy" width={58} height={58} />
        </View>

        <View style={styles.texts}>
          <Text style={styles.label}>SIGNED IN AS</Text>
          <Text style={styles.account} numberOfLines={1}>
            {accountLabel}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            YOUR HAMSTASH ACCOUNT
          </Text>
        </View>
      </View>

      <View style={styles.baseline} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  avatarGround: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: colors.sage,
    overflow: 'hidden',
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.8,
    color: colors.inkMuted,
  },
  account: {
    marginTop: 2,
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.ink,
  },
  meta: {
    marginTop: 1,
    fontFamily: fonts.monoRegular,
    fontSize: 7.5,
    lineHeight: 11,
    letterSpacing: 0.25,
    color: colors.inkMuted,
  },
  baseline: {
    height: 1,
    marginTop: 16,
    backgroundColor: colors.ink,
  },
});
