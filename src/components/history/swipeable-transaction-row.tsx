import { Trash } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { TransactionRow } from '@/components/history/transaction-row';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category, Transaction } from '@/types/models';

type SwipeableTransactionRowProps = {
  transaction: Transaction;
  category: Category | null;
  onPress: () => void;
  onDelete: (swipeable: SwipeableMethods) => void;
};

/** A History row that reveals a delete action when swiped left. */
export function SwipeableTransactionRow({
  transaction,
  category,
  onPress,
  onDelete,
}: SwipeableTransactionRowProps) {
  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={styles.container}
      renderRightActions={(_progress, _translation, swipeable) => (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Delete transaction"
          onPress={() => onDelete(swipeable)}
          activeScale={0.96}
          style={styles.action}>
          <Trash size={20} color={colors.white} strokeWidth={2.25} />
          <Text style={styles.actionLabel}>Delete</Text>
        </PressableScale>
      )}>
      <TransactionRow transaction={transaction} category={category} onPress={onPress} />
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.row,
    overflow: 'hidden',
    backgroundColor: colors.expense,
  },
  action: {
    width: 92,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.expense,
  },
  actionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.white,
  },
});
