import { StatusBar } from 'expo-status-bar';
import { Check, Trash2, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Perforation } from '@/components/larder/perforation';
import { Stamp } from '@/components/larder/stamp';
import { MotionSheet } from '@/components/ui/motion-sheet';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { CategoryInput, CategoryMutationResult } from '@/hooks/use-categories';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { roundMoney } from '@/lib/allowance';
import { CATEGORY_COLORS, DEFAULT_CATEGORY_COLOR } from '@/lib/category-colors';
import { glyphColorForCategory } from '@/lib/category-glyph';
import { CATEGORY_ICON_CHOICES, iconForCategory } from '@/lib/category-icons';
import { colors, fonts } from '@/theme';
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

/**
 * Full-screen Larder editor for a shelf label (Figma has no card for this, so
 * it borrows the shelf-index type, sage header and ruled fields).
 */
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
  const selectedIcon = CATEGORY_ICON_CHOICES.find((choice) => choice.key === icon);
  const selectedColor = CATEGORY_COLORS.find(
    (option) => option.color.toLowerCase() === color.toLowerCase(),
  );

  // Refill the form every time the editor opens for a different category.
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
    <MotionSheet
      visible={visible}
      onClose={onClose}
      variant="screen"
      dismissLabel="Close the category editor"
      contentStyle={[styles.root, { paddingBottom: keyboardHeight }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <View style={styles.headerInner}>
            <View style={styles.topRow}>
              <Text style={styles.eyebrow} numberOfLines={1}>
                THE LARDER  /  SHELF INDEX
              </Text>

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Close the category editor"
                hitSlop={8}
                onPress={onClose}
                activeScale={0.94}
                activeOpacity={0.7}
                style={styles.close}>
                <X size={18} color={colors.ink} strokeWidth={2} />
              </PressableScale>
            </View>

            <Text
              style={styles.title}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}>
              {isEditing ? 'Edit category' : 'Register a category'}
            </Text>

            <View style={styles.metaRow}>
              <Stamp label={isEditing ? 'EDIT' : 'NEW'} compact />
              <Text style={styles.metaText} numberOfLines={1}>
                {isEditing ? 'AMEND THIS SHELF CARD' : 'A NEW CARD FOR THE SHELF'}
              </Text>
            </View>
          </View>

          <View style={styles.perforation} pointerEvents="none">
            <Perforation />
          </View>
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={[styles.field, styles.firstField]}>
            <Text style={styles.fieldLabel}>NAME</Text>
            <TextInput
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError(null);
              }}
              accessibilityLabel="Category name"
              placeholder="e.g. Snacks"
              placeholderTextColor={colors.inkFaint}
              selectionColor={colors.ink}
              underlineColorAndroid="transparent"
              style={styles.input}
              maxLength={30}
              autoCapitalize="words"
              returnKeyType="done"
            />
            <View style={styles.fieldRule} />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>MONTHLY LIMIT</Text>
            <View style={styles.limitRow}>
              <Text style={styles.currency}>₱</Text>
              <TextInput
                value={limit}
                onChangeText={(value) => {
                  setLimit(value);
                  setError(null);
                }}
                accessibilityLabel="Monthly limit in pesos"
                placeholder="No limit"
                placeholderTextColor={colors.inkFaint}
                selectionColor={colors.ink}
                underlineColorAndroid="transparent"
                style={[styles.input, styles.limitInput]}
                keyboardType="decimal-pad"
                maxLength={12}
                returnKeyType="done"
              />
            </View>
            <View style={styles.fieldRule} />
            <Text style={styles.hint}>
              Optional. We warn you after a save that pushes this month’s spending past the limit.
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.group}>
            <View style={styles.groupHeader}>
              <Text style={styles.fieldLabel}>GLYPH</Text>
              <Text style={styles.groupMeta} numberOfLines={1}>
                {selectedIcon?.label.toUpperCase() ?? 'OTHER'}
              </Text>
            </View>

            <View style={styles.glyphGrid}>
              {CATEGORY_ICON_CHOICES.map((choice) => {
                const Icon = iconForCategory(choice.key);
                const isSelected = choice.key === icon;

                return (
                  <PressableScale
                    key={choice.key}
                    accessibilityRole="button"
                    accessibilityLabel={`${choice.label} glyph`}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      setIcon(choice.key);
                      setError(null);
                    }}
                    activeScale={0.94}
                    activeOpacity={0.7}
                    style={[styles.glyphButton, isSelected && styles.glyphSelected]}>
                    <Icon
                      size={20}
                      color={glyphColorForCategory(color)}
                      strokeWidth={2}
                    />
                  </PressableScale>
                );
              })}
            </View>
          </View>

          <View style={styles.group}>
            <View style={styles.groupHeader}>
              <Text style={styles.fieldLabel}>COLOUR</Text>
              <Text style={styles.groupMeta} numberOfLines={1}>
                {selectedColor?.name.toUpperCase() ?? 'CUSTOM'}
              </Text>
            </View>

            <View style={styles.colorGrid}>
              {CATEGORY_COLORS.map((option) => {
                const isSelected = option.color.toLowerCase() === color.toLowerCase();

                return (
                  <PressableScale
                    key={option.color}
                    accessibilityRole="button"
                    accessibilityLabel={`${option.name} colour`}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      setColor(option.color);
                      setError(null);
                    }}
                    activeScale={0.94}
                    activeOpacity={0.7}
                    style={[styles.swatchButton, isSelected && styles.swatchSelected]}>
                    <View style={[styles.swatch, { backgroundColor: option.color }]}>
                      {isSelected ? (
                        <Check size={14} color={colors.paper} strokeWidth={3} />
                      ) : null}
                    </View>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          {category ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Delete ${category.name}`}
              disabled={isSaving}
              onPress={confirmDelete}
              activeScale={0.98}
              activeOpacity={0.75}
              style={styles.deleteButton}>
              <Trash2 size={15} color={colors.moneyOut} strokeWidth={2} />
              <Text style={styles.deleteLabel}>DELETE THIS LABEL</Text>
            </PressableScale>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: keyboardHeight > 0 ? 12 : insets.bottom + 12 },
          ]}>
          {error ? (
            <Text style={styles.error} numberOfLines={2}>
              {error}
            </Text>
          ) : null}

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={isEditing ? 'Save category changes' : 'Add category'}
            disabled={isSaving}
            onPress={() => {
              void handleSubmit();
            }}
            activeScale={0.98}
            activeOpacity={0.9}
            style={[styles.save, isSaving && styles.saveDisabled]}>
            {isSaving ? (
              <ActivityIndicator size="small" color={colors.paper} />
            ) : (
              <Text style={styles.saveLabel}>
                {isEditing ? 'Save changes' : 'Add to the shelf'}
              </Text>
            )}
          </PressableScale>
        </View>

        {visible ? <StatusBar style="dark" /> : null}
    </MotionSheet>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  header: {
    backgroundColor: colors.sage,
  },
  headerInner: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  eyebrow: {
    flex: 1,
    minWidth: 0,
    marginTop: 7,
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.05,
    color: colors.ink,
  },
  close: {
    width: 34,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: colors.ink,
  },
  title: {
    marginTop: 4,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.64,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  metaText: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 11,
    letterSpacing: 0.6,
    color: colors.inkMuted,
  },
  perforation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -5,
  },
  body: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
  },
  field: {
    marginTop: 20,
  },
  firstField: {
    marginTop: 0,
  },
  fieldLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.8,
    color: colors.ink,
  },
  input: {
    marginTop: 4,
    paddingHorizontal: 0,
    paddingVertical: 8,
    fontFamily: fonts.displaySemiBold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.ink,
  },
  limitRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currency: {
    marginTop: 4,
    marginRight: 6,
    fontFamily: fonts.displaySemiBold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.ink,
  },
  limitInput: {
    flex: 1,
  },
  fieldRule: {
    height: 1.2,
    backgroundColor: colors.ink,
  },
  hint: {
    marginTop: 8,
    paddingRight: 8,
    fontFamily: fonts.serifItalic,
    fontSize: 14,
    lineHeight: 19,
    color: colors.inkMuted,
  },
  divider: {
    height: 1,
    marginTop: 24,
    backgroundColor: colors.ledgerRule,
  },
  group: {
    marginTop: 20,
    gap: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  groupMeta: {
    flexShrink: 1,
    fontFamily: fonts.mono,
    fontSize: 8,
    lineHeight: 11,
    letterSpacing: 0.6,
    color: colors.inkMuted,
  },
  glyphGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  glyphButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.ledgerRule,
  },
  glyphSelected: {
    borderWidth: 1.2,
    borderColor: colors.ink,
    backgroundColor: colors.sage,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatchButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    borderWidth: 1.2,
    borderColor: 'transparent',
  },
  swatchSelected: {
    borderColor: colors.ink,
  },
  swatch: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  deleteButton: {
    height: 44,
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.2,
    borderColor: colors.moneyOut,
  },
  deleteLabel: {
    fontFamily: fonts.mono,
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 0.7,
    color: colors.moneyOut,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.ledgerRule,
    backgroundColor: colors.paper,
  },
  error: {
    marginBottom: 8,
    fontFamily: fonts.monoRegular,
    fontSize: 10,
    lineHeight: 14,
    color: colors.moneyOut,
  },
  save: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  saveDisabled: {
    opacity: 0.7,
  },
  saveLabel: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.paper,
  },
});
