import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { MoodMascot } from '@/components/larder/mood-mascot';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';

type AddTransactionHeaderProps = {
  onBack: () => void;
  title: string;
  /** e.g. "THE LARDER  /  NEW ENTRY". */
  eyebrow: string;
  /** e.g. "ENTRY  /  01". */
  stamp: string;
};

/** The entry slip header (Figma node 116:399). */
export function AddTransactionHeader({
  onBack,
  title,
  eyebrow,
  stamp,
}: AddTransactionHeaderProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow} numberOfLines={1}>
        {eyebrow}
      </Text>

      <View style={styles.titleRow}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          activeScale={0.94}
          activeOpacity={0.6}
          onPress={onBack}
          style={styles.back}>
          <ChevronLeft size={18} color={colors.ink} strokeWidth={2} />
        </PressableScale>

        <Text
          style={styles.title}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}>
          {title}
        </Text>
      </View>

      <View style={styles.stamp}>
        <Text style={styles.stampLabel} numberOfLines={1}>
          {stamp}
        </Text>
      </View>

      <View style={styles.mascot} pointerEvents="none" accessibilityElementsHidden>
        <MoodMascot mood="calm" width={70} height={70} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.9,
    color: colors.ink,
  },
  titleRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  back: {
    width: 28,
    height: 28,
    borderWidth: 1.2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.35,
    color: colors.ink,
  },
  stamp: {
    alignSelf: 'flex-start',
    height: 19,
    marginTop: 8,
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  stampLabel: {
    fontFamily: fonts.mono,
    fontSize: 7.5,
    lineHeight: 10,
    letterSpacing: 0.3,
    color: colors.ink,
  },
  mascot: {
    position: 'absolute',
    top: 54,
    right: -12,
  },
});
