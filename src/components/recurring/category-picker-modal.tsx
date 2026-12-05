import { Ban, Check, X } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/categories/category-icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radii, shadows, spacing } from '@/theme';
import type { Category } from '@/types/models';

type CategoryPickerModalProps = {
  visible: boolean;
  categories: Category[];
  selectedId: string | null;
  /** Income rows may have no category at all. */
  allowNone?: boolean;
  onSelect: (categoryId: string | null) => void;
  onClose: () => void;
};

/** Small category chooser opened from the Recurring edit sheet. */
export function CategoryPickerModal({
  visible,
  categories,
  selectedId,
  allowNone,
  onSelect,
  onClose,
}: CategoryPickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Close the category picker"
          onPress={onClose}
        />

        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Pick a category</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              onPress={onClose}
              activeScale={0.94}
              style={styles.close}>
              <X size={18} color={colors.textMuted} strokeWidth={2.25} />
            </PressableScale>
          </View>

          <ScrollView
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}>
            {allowNone ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="No category"
                accessibilityState={{ selected: selectedId === null }}
                onPress={() => onSelect(null)}
                activeScale={0.99}
                style={styles.row}>
                <View style={[styles.iconBox, styles.noneIcon]}>
                  <Ban size={18} color={colors.textMuted} strokeWidth={2} />
                </View>
                <Text style={styles.name}>No category</Text>
                {selectedId === null ? (
                  <Check size={18} color={colors.primary} strokeWidth={2.5} />
                ) : null}
              </PressableScale>
            ) : null}

            {categories.map((category) => {
              const isSelected = category.id === selectedId;

              return (
                <PressableScale
                  key={category.id}
                  accessibilityRole="button"
                  accessibilityLabel={category.name}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelect(category.id)}
                  activeScale={0.99}
                  style={styles.row}>
                  <CategoryIcon
                    icon={category.icon}
                    color={category.color ?? colors.textMuted}
                    size="picker"
                  />
                  <Text style={styles.name} numberOfLines={1}>
                    {category.name}
                  </Text>
                  {isSelected ? (
                    <Check size={18} color={colors.primary} strokeWidth={2.5} />
                  ) : null}
                </PressableScale>
              );
            })}

            {categories.length === 0 ? (
              <Text style={styles.empty}>No categories yet.</Text>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    backgroundColor: colors.overlayStrong,
  },
  card: {
    width: '100%',
    maxHeight: '70%',
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
  },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  list: {
    gap: spacing.xs,
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noneIcon: {
    backgroundColor: colors.pill,
  },
  name: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  empty: {
    paddingVertical: spacing.lg,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
