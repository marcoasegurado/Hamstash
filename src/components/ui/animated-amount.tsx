import { Text, type StyleProp, type TextStyle } from 'react-native';

import { AnimatedValue } from '@/components/ui/animated-value';

type AnimatedAmountProps = {
  value: number;
  /** Turns the number into display text, e.g. formatCurrency. */
  format: (value: number) => string;
  style?: StyleProp<TextStyle>;
};

/**
 * Financial amounts crossfade with a 6px vertical shift when their data changes
 * (Motion Guidelines — "Amounts and seed counts"). It replaced the old
 * count-up: numbers stay readable while they change, and nothing animates when
 * the amount is the same.
 */
export function AnimatedAmount({ value, format, style }: AnimatedAmountProps) {
  return (
    <AnimatedValue value={format(value)}>
      {(label) => (
        <Text style={style} numberOfLines={1} adjustsFontSizeToFit>
          {label}
        </Text>
      )}
    </AnimatedValue>
  );
}
