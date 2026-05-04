/**
 * FinTrack Pro — Add/Edit Category Modal
 * Create or edit categories with name, emoji icon, color, and budget cap.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { useCategoryStore } from '../store/useCategoryStore';
import { generateId } from '../utils/formatters';
import { Category } from '../models/types';
import { CategoryIcon } from './CategoryIcon';
import { CategoryColorPickerModal } from './CategoryColorPickerModal';
import {
  commitStagedCategoryIcon,
  discardStagingCategoryIconIfNeeded,
  deleteCategoryIconFileIfExists,
  isStagingCategoryIconUri,
  stagePickedCategoryIcon,
} from '../utils/categoryIconStorage';

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  editCategory?: Category | null; // If provided, we're editing
}

// Curated emoji library grouped by type
const EMOJI_GROUPS: { title: string; emojis: string[] }[] = [
  {
    title: 'Food & Drink',
    emojis: [
      '🍕',
      '🍔',
      '🍟',
      '🌮',
      '🍜',
      '🍣',
      '🍰',
      '☕',
      '🍺',
      '🥗',
      '🧁',
      '🍩',
      '🍎',
      '🥑',
      '🍳',
    ],
  },
  {
    title: 'Transport',
    emojis: ['🚗', '🚕', '🚌', '🚇', '✈️', '🚲', '⛽', '🛵', '🚂', '🚁', '🛳️', '🏍️'],
  },
  {
    title: 'Shopping',
    emojis: ['🛍️', '👗', '👟', '💄', '🎁', '💎', '👜', '🧥', '👓', '🛒', '🏪', '📦'],
  },
  {
    title: 'Bills & Finance',
    emojis: ['📄', '💡', '💧', '📱', '🏦', '💳', '🧾', '📊', '💰', '💵', '💸', '🪙'],
  },
  {
    title: 'Health & Fitness',
    emojis: ['💊', '🏥', '🏋️', '🧘', '🦷', '👁️', '💉', '🩺', '🏃', '🚴', '🧬', '❤️'],
  },
  {
    title: 'Entertainment',
    emojis: ['🎬', '🎮', '🎵', '📺', '🎭', '🎪', '🎨', '📷', '🎳', '🎯', '🎲', '🃏'],
  },
  {
    title: 'Education',
    emojis: ['📚', '🎓', '✏️', '📝', '💻', '🔬', '📐', '🗂️', '📖', '🏫', '🎒', '📎'],
  },
  {
    title: 'Home & Living',
    emojis: ['🏠', '🛋️', '🛏️', '🧹', '🔧', '🔑', '🏡', '🪑', '🖼️', '💡', '🧺'],
  },
  {
    title: 'Travel',
    emojis: ['🏖️', '⛰️', '🏕️', '🗺️', '🧳', '🌍', '🏔️', '🌴', '🗼', '🎡', '⛺', '🌅'],
  },
  {
    title: 'Income',
    emojis: ['💰', '💵', '💼', '📈', '🏢', '💻', '🤝', '📊', '🏆', '⭐', '🎯', '📌'],
  },
];

// Color swatches
const COLOR_SWATCHES = [
  '#FF6B6B',
  '#FF8A65',
  '#FFB347',
  '#FFD93D',
  '#6BCB77',
  '#4ECDC4',
  '#00D4B8',
  '#00B89F',
  '#60A5FA',
  '#6C63FF',
  '#8B5CF6',
  '#A78BFA',
  '#F472B6',
  '#E8405A',
  '#94A3B8',
  '#78716C',
];

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  visible,
  onClose,
  editCategory,
}) => {
  const { colors } = useTheme();
  const { addCategory, updateCategory, deleteCategory } = useCategoryStore();

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📌');
  const [color, setColor] = useState('#6C63FF');
  const [budgetCap, setBudgetCap] = useState('');
  const [customHex, setCustomHex] = useState('');
  const [appliesTo, setAppliesTo] = useState<'all' | 'income' | 'expense'>('all');
  const [iconImageUri, setIconImageUri] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const iconImageUriAtOpenRef = useRef<string | null>(null);

  const isEditing = !!editCategory;

  const resetForm = () => {
    setName('');
    setIcon('📌');
    setColor('#6C63FF');
    setBudgetCap('');
    setCustomHex('');
    setAppliesTo('all');
    setIconImageUri(null);
    setShowColorPicker(false);
  };

  useEffect(() => {
    if (!visible) return;
    iconImageUriAtOpenRef.current = editCategory?.iconImageUri ?? null;
    if (editCategory) {
      setName(editCategory.name);
      setIcon(editCategory.icon);
      setColor(editCategory.color);
      setIconImageUri(editCategory.iconImageUri ?? null);
      setBudgetCap(editCategory.budgetCap ? editCategory.budgetCap.toString() : '');
      setAppliesTo(editCategory.appliesTo ?? 'all');
    } else {
      resetForm();
    }
  }, [editCategory, visible]);

  /**
   * Function: closeModal
   * Purpose: User cancelled the sheet — remove any draft icon file, reset fields, and notify parent.
   *
   * Code Flow:
   * 1. Capture current iconImageUri before state changes.
   * 2. discardStagingCategoryIconIfNeeded deletes a staging copy if present.
   * 3. resetForm clears local form state; onClose informs the parent to hide the modal.
   */
  const closeModal = () => {
    const uri = iconImageUri;
    void (async () => {
      await discardStagingCategoryIconIfNeeded(uri);
      resetForm();
      onClose();
    })();
  };

  /**
   * Function: pickCategoryPhoto
   * Purpose: Opens the device photo library, stages a square crop copy for the category icon, and updates preview state.
   *
   * Code Flow:
   * 1. Request media library permission via expo-image-picker; alert and return if denied.
   * 2. launchImageLibraryAsync with square aspect and quality cap.
   * 3. If canceled or no asset URI, return.
   * 4. discardStagingCategoryIconIfNeeded removes any prior staging file from the current state.
   * 5. stagePickedCategoryIcon copies the asset into documentDirectory; setIconImageUri stores the staging path.
   */
  const pickCategoryPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Photos',
          'Allow photo library access in Settings to use a custom category picture.',
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      if (iconImageUri && isStagingCategoryIconUri(iconImageUri)) {
        await discardStagingCategoryIconIfNeeded(iconImageUri);
      }
      const staged = await stagePickedCategoryIcon(result.assets[0].uri);
      setIconImageUri(staged);
    } catch {
      Alert.alert('Image', 'Could not load that photo. Try another image.');
    }
  };

  /**
   * Function: clearCategoryPhoto
   * Purpose: Removes the custom photo (staging or persisted) from the form and deletes staging files from disk.
   *
   * Code Flow:
   * 1. If current iconImageUri is staging, discardStagingCategoryIconIfNeeded deletes it.
   * 2. setIconImageUri(null) switches the UI back to emoji-only mode.
   */
  const clearCategoryPhoto = () => {
    void (async () => {
      await discardStagingCategoryIconIfNeeded(iconImageUri);
      setIconImageUri(null);
    })();
  };

  /**
   * Function: handleSave
   * Purpose: Validates inputs, commits a staged photo icon to disk when needed, and persists the category via the store.
   *
   * Code Flow:
   * 1. Validate name and optional budget; return with alerts if invalid.
   * 2. For edit: resolve final icon URI via commitStagedCategoryIcon when staging exists; if cleared, deleteCategoryIconFileIfExists removes the prior file.
   * 3. For create: generateId, commit staging to `{id}.jpg` when applicable, then addCategory with the new entity.
   * 4. resetForm and onClose finish the flow after updateCategory or addCategory returns.
   */
  const handleSave = () => {
    void (async () => {
      if (!name.trim()) {
        Alert.alert('Name Required', 'Please enter a category name.');
        return;
      }

      const parsedBudget = budgetCap ? parseFloat(budgetCap) : null;
      if (budgetCap && (!parsedBudget || parsedBudget <= 0)) {
        Alert.alert('Invalid Budget', 'Please enter a valid budget amount or leave it empty.');
        return;
      }

      const stagedOrPersisted = iconImageUri;

      if (isEditing && editCategory) {
        let finalUri: string | null = stagedOrPersisted;
        if (stagedOrPersisted && isStagingCategoryIconUri(stagedOrPersisted)) {
          finalUri = await commitStagedCategoryIcon(stagedOrPersisted, editCategory.id);
        } else if (stagedOrPersisted) {
          finalUri = stagedOrPersisted;
        } else {
          finalUri = null;
        }

        if (!finalUri && iconImageUriAtOpenRef.current) {
          await deleteCategoryIconFileIfExists(iconImageUriAtOpenRef.current);
        }

        updateCategory(editCategory.id, {
          name: name.trim(),
          icon,
          color,
          iconImageUri: finalUri,
          budgetCap: parsedBudget,
          appliesTo,
        });
      } else {
        const newId = generateId();
        let finalUri: string | null = null;
        if (stagedOrPersisted && isStagingCategoryIconUri(stagedOrPersisted)) {
          finalUri = await commitStagedCategoryIcon(stagedOrPersisted, newId);
        } else if (stagedOrPersisted) {
          finalUri = stagedOrPersisted;
        }

        const newCategory: Category = {
          id: newId,
          name: name.trim(),
          icon,
          color,
          iconImageUri: finalUri,
          budgetCap: parsedBudget,
          isDefault: false,
          createdAt: Date.now(),
          appliesTo,
        };
        addCategory(newCategory);
      }

      resetForm();
      onClose();
    })();
  };

  const handleDelete = () => {
    if (!editCategory) return;
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${editCategory.name}"? Existing transactions will keep the category name.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              await discardStagingCategoryIconIfNeeded(iconImageUri);
              await deleteCategory(editCategory.id);
              resetForm();
              onClose();
            })();
          },
        },
      ],
    );
  };

  const handleCustomHex = () => {
    const hex = customHex.startsWith('#') ? customHex : `#${customHex}`;
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      setColor(hex);
      setCustomHex('');
    } else {
      Alert.alert('Invalid Color', 'Please enter a valid 6-digit hex color (e.g. FF6B6B)');
    }
  };

  return (
    <>
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={closeModal}
    >
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={closeModal}>
                <Text style={[styles.cancelBtn, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.title, { color: colors.text }]}>
                {isEditing ? 'Edit Category' : 'New Category'}
              </Text>
              <TouchableOpacity onPress={handleSave}>
                <Text style={[styles.saveBtn, { color: colors.accent }]}>
                  {isEditing ? 'Update' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Preview */}
              <View style={styles.previewWrap}>
                <View style={[styles.previewBubble, { backgroundColor: color + '20' }]}>
                  <CategoryIcon icon={icon} iconImageUri={iconImageUri} size={32} />
                </View>
                <Text
                  style={[styles.previewName, { color: name ? colors.text : colors.textMuted }]}
                >
                  {name || 'Category Name'}
                </Text>
                <View style={[styles.previewDot, { backgroundColor: color }]} />
              </View>

              {/* Name Input */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>NAME</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.surface2,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="e.g. Groceries, Rent, Freelance"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  maxLength={30}
                />
              </View>

              {/* Icon: photo + emoji */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>ICON</Text>
                <View style={styles.photoRow}>
                  <TouchableOpacity
                    onPress={pickCategoryPhoto}
                    style={[
                      styles.photoBtn,
                      { backgroundColor: colors.surface2, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.photoBtnText, { color: colors.accent }]}>
                      Choose photo
                    </Text>
                  </TouchableOpacity>
                  {iconImageUri ? (
                    <TouchableOpacity
                      onPress={clearCategoryPhoto}
                      style={[styles.photoClearBtn, { borderColor: colors.border }]}
                    >
                      <Text style={[styles.photoClearText, { color: colors.textMuted }]}>
                        Use emoji
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
                {EMOJI_GROUPS.map((group) => (
                  <View key={group.title} style={styles.emojiGroup}>
                    <Text style={[styles.emojiGroupTitle, { color: colors.textMuted }]}>
                      {group.title}
                    </Text>
                    <View style={styles.emojiGrid}>
                      {group.emojis.map((emoji) => (
                        <TouchableOpacity
                          key={emoji}
                          onPress={() => {
                            void (async () => {
                              if (iconImageUri && isStagingCategoryIconUri(iconImageUri)) {
                                await discardStagingCategoryIconIfNeeded(iconImageUri);
                              }
                              setIconImageUri(null);
                              setIcon(emoji);
                            })();
                          }}
                          style={[
                            styles.emojiCell,
                            icon === emoji &&
                              !iconImageUri && {
                                backgroundColor: color + '25',
                                borderColor: color,
                                borderWidth: 2,
                              },
                          ]}
                        >
                          <Text style={styles.emojiChar}>{emoji}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                ))}
              </View>

              {/* Color Picker */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>COLOR</Text>
                <View style={styles.colorGrid}>
                  {COLOR_SWATCHES.map((swatch) => (
                    <TouchableOpacity
                      key={swatch}
                      onPress={() => setColor(swatch)}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: swatch },
                        color === swatch && styles.colorSwatchSelected,
                      ]}
                    >
                      {color === swatch && <Text style={styles.colorCheck}>✓</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Custom hex */}
                <View style={styles.customHexRow}>
                  <Text style={[styles.hexLabel, { color: colors.textMuted }]}>#</Text>
                  <TextInput
                    style={[
                      styles.hexInput,
                      {
                        backgroundColor: colors.surface2,
                        color: colors.text,
                        borderColor: colors.border,
                      },
                    ]}
                    placeholder="Custom hex (e.g. FF6B6B)"
                    placeholderTextColor={colors.textMuted}
                    value={customHex}
                    onChangeText={setCustomHex}
                    maxLength={6}
                    autoCapitalize="characters"
                  />
                  <TouchableOpacity
                    onPress={handleCustomHex}
                    style={[styles.hexBtn, { backgroundColor: colors.accent }]}
                  >
                    <Text style={styles.hexBtnText}>Set</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={() => setShowColorPicker(true)}
                  style={[
                    styles.colorPickerOpenBtn,
                    { borderColor: colors.accent, backgroundColor: colors.accent + '12' },
                  ]}
                >
                  <Text style={[styles.colorPickerOpenText, { color: colors.accent }]}>
                    Open color picker (RGB)
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Applies to transaction types */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>USE FOR</Text>
                <View style={styles.recurringRow}>
                  {(
                    [
                      { key: 'all' as const, label: 'All' },
                      { key: 'expense' as const, label: 'Expenses' },
                      { key: 'income' as const, label: 'Income' },
                    ] as const
                  ).map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      onPress={() => setAppliesTo(opt.key)}
                      style={[
                        styles.recurringChip,
                        {
                          backgroundColor:
                            appliesTo === opt.key ? colors.accent + '20' : colors.surface2,
                          borderColor: appliesTo === opt.key ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.recurringChipText,
                          {
                            color: appliesTo === opt.key ? colors.accent : colors.textMuted,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Budget Cap */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  MONTHLY BUDGET (OPTIONAL)
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.surface2,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="e.g. 5000 (leave empty for no limit)"
                  placeholderTextColor={colors.textMuted}
                  value={budgetCap}
                  onChangeText={setBudgetCap}
                  keyboardType="numeric"
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity
                onPress={handleSave}
                activeOpacity={0.85}
                style={[styles.saveBigBtn, { backgroundColor: color }]}
              >
                <View style={styles.saveBigBtnInner}>
                  <CategoryIcon icon={icon} iconImageUri={iconImageUri} size={20} />
                  <Text style={styles.saveBigBtnText}>
                    {isEditing ? 'Update Category' : 'Create Category'}
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Delete (only when editing) */}
              {isEditing && (
                <TouchableOpacity
                  onPress={handleDelete}
                  activeOpacity={0.85}
                  style={[styles.deleteBtn, { borderColor: colors.red }]}
                >
                  <Text style={[styles.deleteBtnText, { color: colors.red }]}>
                    🗑️ Delete Category
                  </Text>
                </TouchableOpacity>
              )}

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>

    <CategoryColorPickerModal
      visible={visible && showColorPicker}
      initialHex={color}
      themeColors={{
        surface: colors.surface,
        text: colors.text,
        textMuted: colors.textMuted,
        border: colors.border,
        accent: colors.accent,
      }}
      onConfirm={(hex) => {
        setColor(hex);
        setCustomHex('');
      }}
      onDismiss={() => setShowColorPicker(false)}
    />
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
    minHeight: '60%',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: 16,
    paddingBottom: 8,
  },
  cancelBtn: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '500',
  },
  title: {
    fontSize: FontSizes.body,
    fontWeight: '700',
  },
  saveBtn: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: 20,
  },
  // Preview
  previewWrap: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: 8,
  },
  previewBubble: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewName: {
    fontSize: FontSizes.h3,
    fontWeight: '600',
  },
  previewDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  // Sections
  section: {
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  textInput: {
    borderRadius: Radii.input,
    borderWidth: 1,
    padding: 14,
    fontSize: FontSizes.bodySmall,
  },
  // Emoji picker
  emojiGroup: {
    marginBottom: Spacing.md,
  },
  emojiGroupTitle: {
    fontSize: FontSizes.label,
    fontWeight: '500',
    marginBottom: 6,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  emojiCell: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiChar: {
    fontSize: 22,
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  photoBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: Radii.input,
    borderWidth: 1,
  },
  photoBtnText: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  photoClearBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radii.input,
    borderWidth: 1,
    justifyContent: 'center',
  },
  photoClearText: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  // Color picker
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: Spacing.md,
  },
  colorSwatch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  colorCheck: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  customHexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hexLabel: {
    fontSize: FontSizes.body,
    fontWeight: '600',
  },
  hexInput: {
    flex: 1,
    borderRadius: Radii.input,
    borderWidth: 1,
    padding: 10,
    fontSize: FontSizes.bodySmall,
  },
  hexBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.small,
  },
  hexBtnText: {
    color: '#FFF',
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  colorPickerOpenBtn: {
    marginTop: Spacing.sm,
    paddingVertical: 12,
    borderRadius: Radii.input,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  colorPickerOpenText: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
  },
  // Save
  saveBigBtn: {
    paddingVertical: 16,
    borderRadius: Radii.input,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  saveBigBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveBigBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.body,
    fontWeight: '700',
  },
  deleteBtn: {
    paddingVertical: 14,
    borderRadius: Radii.input,
    alignItems: 'center',
    marginTop: Spacing.md,
    borderWidth: 1.5,
  },
  deleteBtnText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
  },
  recurringRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  recurringChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: Radii.chip,
    borderWidth: 1,
  },
  recurringChipText: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
});
