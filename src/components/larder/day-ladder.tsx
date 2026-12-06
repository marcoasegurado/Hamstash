import { StyleSheet, Text, View } from 'react-native';

import type { LarderDay } from '@/lib/larder';
import { formatCurrencyCompact } from '@/lib/formatters';
import { colors, fonts } from '@/theme';

type DayLadderProps = {
  days: LarderDay[];
  /** Days beyond the five slots, shown as a compact "+N DAYS" strip. */
  extraDays: number;
};

/** The vertical strip of spending days down the left of the status slab. */
export function DayLadder({ days, extraDays }: DayLadderProps) {
  if (days.length === 0) return null;

  return (
    <View style={styles.ladder} importantForAccessibility="no-hide-descendants">
      {days.map((day) => {
        const onInk = day.isToday;

        return (
          <View
            key={`${day.weekday}-${day.day}`}
            style={[styles.block, onInk ? styles.blockToday : styles.blockOther]}>
            <Text style={[styles.weekday, onInk && styles.onInkSoft]}>{day.weekday}</Text>
            <Text style={[styles.day, onInk && styles.onInk]}>{day.day}</Text>
            <Text style={[styles.amount, onInk && styles.onInk]}>
              {formatCurrencyCompact(day.amount)}
            </Text>
          </View>
        );
      })}

      {extraDays > 0 ? (
        <View style={styles.extra}>
          <Text style={styles.extraText}>{`+${extraDays}\nDAYS`}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ladder: {
    width: 40,
    gap: 6,
  },
  block: {
    width: 40,
    height: 66,
    borderWidth: 1.2,
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 4,
  },
  blockToday: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  blockOther: {
    borderColor: colors.ink,
  },
  weekday: {
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 0.64,
    color: colors.inkSoft,
  },
  day: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 22,
    color: colors.ink,
  },
  amount: {
    marginTop: 'auto',
    fontFamily: fonts.mono,
    fontSize: 9.5,
    lineHeight: 12,
    color: colors.ink,
  },
  onInk: {
    color: colors.paper,
  },
  onInkSoft: {
    color: colors.paperSoft,
  },
  extra: {
    width: 40,
    minHeight: 34,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.inkFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraText: {
    fontFamily: fonts.mono,
    fontSize: 7.5,
    lineHeight: 9,
    textAlign: 'center',
    color: colors.inkMuted,
  },
});
