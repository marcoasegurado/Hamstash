import { Trash } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { TransactionRow } from '@/components/history/transaction-row';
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete transaction"
          onPress={() => onDelete(swipeable)}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Trash size={20} color={colors.white} strokeWidth={2.25} />
          <Text style={styles.actionLabel}>Delete</Text>
        </Pressable>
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
  pressed: {
    opacity: 0.85,
  },
});
