import { Check, Coins, Shapes, Trash, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { CategoryInput, CategoryMutationResult } from '@/hooks/use-categories';
import { roundMoney } from '@/lib/allowance';
import {
  CATEGORY_COLORS,
  DEFAULT_CATEGORY_COLOR,
  tintForColor,
} from '@/lib/category-colors';
import { CATEGORY_ICON_CHOICES, iconForCategory } from '@/lib/category-icons';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { colors, fonts, radii, spacing } from '@/theme';
import type { Category } from '@/types/models';

type CategoryFormSheetProps = {
  visible: boolean;
  /** `null` means the form creates a new category. */
  category: Category | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: CategoryInput) => Promise<CategoryMutationResult>;
  onDelete: (category: Category) => Promise<CategoryMutationResult>;
};

export function CategoryFormSheet({
  visible,
  category,
  isSaving,
  onClose,
  onSubmit,
  onDelete,
}: CategoryFormSheetProps) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();

  const [name, setName] = useState('');
  const [icon, setIcon] = useState(CATEGORY_ICON_CHOICES[0]?.key ?? 'ellipsis');
  const [color, setColor] = useState(DEFAULT_CATEGORY_COLOR);
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isEditing = category !== null;

  // Refill the form every time the sheet opens for a different category.
  useEffect(() => {
    if (!visible) return;

    setName(category?.name ?? '');
    setIcon(category?.icon ?? CATEGORY_ICON_CHOICES[0]?.key ?? 'ellipsis');
    setColor(category?.color ?? DEFAULT_CATEGORY_COLOR);
    setLimit(category?.monthly_limit != null ? String(category.monthly_limit) : '');
    setError(null);
  }, [visible, category]);

  async function handleSubmit() {
    if (isSaving) return;

    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Give the category a name.');
      return;
    }

    // Blank means "no limit"; anything else must be a positive amount.
    const trimmedLimit = limit.trim().replace(/,/g, '');
    const parsedLimit = trimmedLimit ? Number(trimmedLimit) : null;
    if (parsedLimit !== null && (!Number.isFinite(parsedLimit) || parsedLimit <= 0)) {
      setError('Enter a monthly limit greater than zero, or leave it blank.');
      return;
    }

    const result = await onSubmit({
      name: trimmedName,
      icon,
      color,
      monthlyLimit: parsedLimit === null ? null : roundMoney(parsedLimit),
    });
    if (result.error) {
      setError(result.error);
      return;
    }
    onClose();
  }

  async function removeCategory(target: Category) {
    setError(null);
    const result = await onDelete(target);
    if (result.error) {
      setError(result.error);
      return;
    }
    onClose();
  }

  function confirmDelete() {
    if (!category) return;

    Alert.alert(
      `Delete ${category.name}?`,
      'Transactions in this category keep their history, but they will no longer have a category.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void removeCategory(category);
          },
        },
      ],
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={[styles.backdrop, { paddingBottom: keyboardHeight }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Close the category form"
          onPress={onClose}
        />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
          <View style={styles.handle} />

          <View style={styles.titleRow}>
            <Text style={styles.title}>{isEditing ? 'Edit category' : 'New category'}</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              onPress={onClose}
              activeScale={0.97}
              activeOpacity={0.7}
              style={styles.close}>
              <X size={18} color={colors.textMuted} strokeWidth={2.25} />
            </PressableScale>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Text style={styles.hint}>
              {isEditing
                ? 'Changes apply everywhere this category is used.'
                : 'Give it a name, icon and colour.'}
            </Text>

            <Input
              label="Name"
              icon={Shapes}
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError(null);
              }}
              placeholder="e.g. Snacks"
              maxLength={30}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={() => {
                void handleSubmit();
              }}
            />

            <View style={styles.limitGroup}>
              <Input
                label="Monthly limit"
                icon={Coins}
                value={limit}
                onChangeText={(value) => {
                  setLimit(value);
                  setError(null);
                }}
                placeholder="No limit"
                keyboardType="decimal-pad"
                maxLength={12}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleSubmit();
                }}
              />
              <Text style={styles.hint}>
                Optional. We warn you after a save that pushes this month’s spending past the
                limit.
              </Text>
            </View>

            <View style={styles.group}>
              <Text style={styles.groupLabel}>Icon</Text>
              <View style={styles.iconGrid}>
                {CATEGORY_ICON_CHOICES.map((choice) => {
                  const Icon = iconForCategory(choice.key);
                  const isSelected = choice.key === icon;

                  return (
                    <PressableScale
                      key={choice.key}
                      accessibilityRole="button"
                      accessibilityLabel={`${choice.label} icon`}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setIcon(choice.key)}
                      activeScale={0.97}
                      activeOpacity={0.7}
                      style={[
                        styles.iconButton,
                        isSelected && {
                          backgroundColor: tintForColor(color),
                          borderColor: color,
                        },
                      ]}>
                      <Icon
                        size={20}
                        color={isSelected ? color : colors.textMuted}
                        strokeWidth={2}
                      />
                    </PressableScale>
                  );
                })}
              </View>
            </View>

            <View style={styles.group}>
              <Text style={styles.groupLabel}>Colour</Text>
              <View style={styles.colorGrid}>
                {CATEGORY_COLORS.map((option) => {
                  const isSelected = option.color.toLowerCase() === color.toLowerCase();

                  return (
                    <PressableScale
                      key={option.color}
                      accessibilityRole="button"
                      accessibilityLabel={`${option.name} colour`}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setColor(option.color)}
                      activeScale={0.97}
                      activeOpacity={0.7}
                      style={[styles.swatchButton, isSelected && { borderColor: colors.text }]}>
                      <View style={[styles.swatch, { backgroundColor: option.color }]}>
                        {isSelected ? (
                          <Check size={16} color={colors.white} strokeWidth={3} />
                        ) : null}
                      </View>
                    </PressableScale>
                  );
                })}
              </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button
              label={isEditing ? 'Save changes' : 'Add category'}
              onPress={() => {
                void handleSubmit();
              }}
              loading={isSaving}
            />

            {category ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`Delete ${category.name}`}
                disabled={isSaving}
                onPress={confirmDelete}
                activeScale={0.97}
                activeOpacity={0.7}
                style={styles.delete}>
                <Trash size={16} color={colors.expense} strokeWidth={2} />
                <Text style={styles.deleteLabel}>Delete category</Text>
              </PressableScale>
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
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pill,
  },
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  group: {
    gap: spacing.sm,
  },
  limitGroup: {
    gap: spacing.xs,
  },
  groupLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primaryDark,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatchButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.white,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
  delete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  deleteLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.expense,
  },
});
