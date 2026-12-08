import { StyleSheet, Text, View } from 'react-native';

import { MoodMascot } from '@/components/larder/mood-mascot';
import { PaperButton } from '@/components/larder/paper-button';
import { Perforation } from '@/components/larder/perforation';
import { colors, fonts } from '@/theme';

type LarderPromptProps = {
  title: string;
  message: string;
  actionLabel: string;
  onPress: () => void;
  tone?: 'prompt' | 'error';
};

/** Paper slab shown when there is no allowance yet, or it could not load. */
export function LarderPrompt({
  title,
  message,
  actionLabel,
  onPress,
  tone = 'prompt',
}: LarderPromptProps) {
  const isError = tone === 'error';

  return (
    <View style={[styles.slab, { backgroundColor: isError ? colors.clay : colors.sage }]}>
      <Text style={styles.eyebrow}>THE LARDER</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      <View style={styles.mascot}>
        <MoodMascot mood={isError ? 'worried' : 'calm'} width={150} />
      </View>

      <View style={styles.action}>
        <PaperButton label={actionLabel} onPress={onPress} />
      </View>

      <View style={styles.perforation} pointerEvents="none">
        <Perforation />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slab: {
    position: 'relative',
    overflow: 'hidden',
    paddingTop: 76,
    paddingHorizontal: 24,
    paddingBottom: 150,
    minHeight: 470,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.4,
    color: colors.inkMuted,
  },
  title: {
    marginTop: 10,
    maxWidth: 220,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.68,
    color: colors.ink,
  },
  message: {
    marginTop: 12,
    maxWidth: 190,
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    lineHeight: 21,
    color: colors.ink,
  },
  mascot: {
    position: 'absolute',
    right: 8,
    bottom: 12,
  },
  action: {
    marginTop: 26,
  },
  // Straddle the slab's bottom edge so the holes read as a torn ticket edge.
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
});
