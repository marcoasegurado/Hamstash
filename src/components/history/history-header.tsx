import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReportsIcon } from '@/components/history/reports-icon';
import { Stamp } from '@/components/larder/stamp';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';

type HistoryHeaderProps = {
  onPressReports: () => void;
};

/**
 * The Ledger's bookplate (Figma node 110:345). Search is still deferred, so the
 * Reports entry point takes the free "Find" slot in the top-right corner.
 */
export function HistoryHeader({ onPressReports }: HistoryHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.top}>
        <View style={styles.left}>
          <Text style={styles.eyebrow}>THE LARDER  /  ENTRY BOOK</Text>
          <Text
            style={styles.title}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.72}>
            The Ledger
          </Text>
        </View>

        <View style={styles.right}>
          <Stamp label="BOOK 01" />

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Open reports"
            hitSlop={12}
            onPress={onPressReports}
            activeScale={0.94}
            activeOpacity={0.7}
            style={styles.reports}>
            <ReportsIcon size={14} color={colors.inkMuted} />
            <Text style={styles.reportsLabel}>REPORTS</Text>
          </PressableScale>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  left: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.05,
    color: colors.ink,
  },
  title: {
    marginTop: 2,
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 41,
    letterSpacing: -0.9,
    color: colors.ink,
  },
  right: {
    alignItems: 'flex-end',
    marginTop: 16,
  },
  reports: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingVertical: 3,
  },
  reportsLabel: {
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 11,
    letterSpacing: 0.9,
    color: colors.inkMuted,
  },
});
