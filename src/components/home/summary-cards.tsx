import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { formatCurrencyCompact } from '@/lib/formatters';
import { colors, fonts, radii, shadows, spacing } from '@/theme';

type SummaryCardProps = {
  label: string;
  value: number;
  icon: LucideIcon;
  tint: string;
  iconColor: string;
};

function SummaryCard({ label, value, icon: Icon, tint, iconColor }: SummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: tint }]}>
        <Icon size={20} color={iconColor} strokeWidth={2} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value} numberOfLines={1}>
          {formatCurrencyCompact(value)}
        </Text>
      </View>
    </View>
  );
}

type SummaryCardsProps = {
  income: number;
  expenses: number;
};

/** Income and Expenses cards under the allowance card (Figma node 4:37). */
export function SummaryCards({ income, expenses }: SummaryCardsProps) {
  return (
    <View style={styles.row}>
      <SummaryCard
        label="Income"
        value={income}
        icon={ArrowDownLeft}
        tint={colors.incomeTint}
        iconColor={colors.income}
      />
      <SummaryCard
        label="Expenses"
        value={expenses}
        icon={ArrowUpRight}
        tint={colors.expenseTint}
        iconColor={colors.expense}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radii.pill,
    ...shadows.cardSoft,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flexShrink: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  value: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
});
