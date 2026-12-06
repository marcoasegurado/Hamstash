import { Trash } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { LedgerEntryRow } from '@/components/history/ledger-entry-row';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, spacing } from '@/theme';
import type { Category, Transaction } from '@/types/models';

type SwipeableTransactionRowProps = {
  transaction: Transaction;
  category: Category | null;
  entry: number;
  meta: string;
  onPress: () => void;
  onDelete: (swipeable: SwipeableMethods) => void;
};

/** A numbered ledger row that reveals a delete action when swiped left. */
export function SwipeableTransactionRow({
  transaction,
  category,
  entry,
  meta,
  onPress,
  onDelete,
}: SwipeableTransactionRowProps) {
  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={styles.container}
      childrenContainerStyle={styles.content}
      renderRightActions={(_progress, _translation, swipeable) => (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Delete transaction"
          onPress={() => onDelete(swipeable)}
          activeScale={0.96}
          style={styles.action}>
          <Trash size={18} color={colors.paper} strokeWidth={2} />
          <Text style={styles.actionLabel}>DELETE</Text>
        </PressableScale>
      )}>
      <LedgerEntryRow
        transaction={transaction}
        category={category}
        entry={entry}
        meta={meta}
        onPress={onPress}
      />
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.paper,
  },
  // Opaque content so the red action only shows once the row is swiped left.
  content: {
    backgroundColor: colors.paper,
  },
  action: {
    width: 92,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.moneyOut,
  },
  actionLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.8,
    color: colors.paper,
  },
});
