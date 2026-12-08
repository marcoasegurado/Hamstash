import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts } from '@/theme';
import type { RepeatChoice } from '@/types/models';

const LABELS: Record<RepeatChoice, string> = {
  never: 'NEVER',
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
};

const OPTIONS: RepeatChoice[] = ['never', 'weekly', 'monthly'];

type EntryRepeatFieldProps = {
  value: RepeatChoice;
  onChange: (value: RepeatChoice) => void;
};

/** The underlined repeat options on the entry slip (Figma node 116:466–472). */
export function EntryRepeatField({ value, onChange }: EntryRepeatFieldProps) {
  return (
    <View>
      <Text style={styles.label}>REPEAT</Text>

      <View style={styles.row}>
        {OPTIONS.map((choice, index) => {
          const isSelected = value === choice;

          return (
            <Fragment key={choice}>
              {index > 0 ? <View style={styles.separator} /> : null}

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={
                  choice === 'never'
                    ? 'Repeat never'
                    : `Repeat ${LABELS[choice].toLowerCase()}`
                }
                accessibilityState={{ selected: isSelected }}
                hitSlop={6}
                activeScale={0.97}
                activeOpacity={0.6}
                onPress={() => onChange(choice)}
                style={styles.option}>
                <Text style={[styles.optionLabel, isSelected && styles.selected]}>
                  {LABELS[choice]}
                </Text>
                <View style={[styles.underline, isSelected && styles.underlineSelected]} />
              </PressableScale>
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  row: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
  },
  separator: {
    width: 1,
    height: 22,
    backgroundColor: colors.ledgerRule,
  },
  option: {
    minWidth: 54,
    paddingVertical: 5,
  },
  optionLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.45,
    color: colors.inkMuted,
  },
  selected: {
    color: colors.ink,
  },
  underline: {
    height: 2,
    marginTop: 4,
    backgroundColor: 'transparent',
  },
  underlineSelected: {
    backgroundColor: colors.ink,
  },
});
