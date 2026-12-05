import { Trash } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { RecurringRow } from '@/components/recurring/recurring-row';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category, RecurringTransaction } from '@/types/models';

type SwipeableRecurringRowProps = {
  item: RecurringTransaction;
  category: Category | null;
  onPress: () => void;
  onToggle: (active: boolean) => void;
  onDelete: (swipeable: SwipeableMethods) => void;
  isSaving?: boolean;
};

/** A Recurring row that reveals a delete action when swiped left. */
export function SwipeableRecurringRow({
  item,
  category,
  onPress,
  onToggle,
  onDelete,
  isSaving,
}: SwipeableRecurringRowProps) {
  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={styles.container}
      renderRightActions={(_progress, _translation, swipeable) => (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Delete recurring transaction"
          onPress={() => onDelete(swipeable)}
          activeScale={0.96}
          style={styles.action}>
          <Trash size={20} color={colors.white} strokeWidth={2.25} />
          <Text style={styles.actionLabel}>Delete</Text>
        </PressableScale>
      )}>
      <RecurringRow
        item={item}
        category={category}
        onPress={onPress}
        onToggle={onToggle}
        isSaving={isSaving}
      />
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
