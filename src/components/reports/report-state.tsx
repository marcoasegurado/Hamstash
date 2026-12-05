import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ReportMascot } from '@/components/reports/report-mascot';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, spacing } from '@/theme';

type ReportStateProps =
  | {
      variant: 'empty';
      monthLabel: string;
      onAction: () => void;
    }
  | {
      variant: 'error';
      message: string;
      onAction: () => void;
      onBack: () => void;
    };

/** Empty and error states for Reports (Figma nodes 47:482 and 47:1046). */
export function ReportState(props: ReportStateProps) {
  const isError = props.variant === 'error';
  const title = isError
    ? 'Couldn’t load your report'
    : `No spending in ${props.monthLabel}`;
  const text = isError
    ? props.message
    : 'Nothing to report yet. Add a transaction and your monthly summary will show up here.';

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <ReportMascot variant={isError ? 'thinking' : 'happy'} size={180} />

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={isError ? 'Try again' : 'Add transaction'}
        onPress={props.onAction}
        activeScale={0.97}
        style={styles.button}>
        <Text style={styles.buttonText}>{isError ? 'Try again' : 'Add transaction'}</Text>
      </PressableScale>

      {isError ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Back to History"
          onPress={props.onBack}
          activeScale={0.97}
          style={styles.textButton}>
          <Text style={styles.textButtonLabel}>Back to History</Text>
        </PressableScale>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  title: {
    marginTop: spacing.tight,
    maxWidth: 260,
    fontFamily: fonts.semiBold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.text,
    textAlign: 'center',
  },
  text: {
    marginTop: spacing.tight,
    maxWidth: 264,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 17,
    color: colors.textMuted,
    textAlign: 'center',
  },
  button: {
    marginTop: 26,
    height: 46,
    paddingHorizontal: spacing.xxxl,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  buttonText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.white,
  },
  textButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xxl,
  },
  textButtonLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.primary,
  },
});
