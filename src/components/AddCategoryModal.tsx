/**
 * FinTrack Pro — Add/Edit Category Modal
 * Create or edit categories with name, emoji icon, color, and budget cap.
 */

import React, { useState, useEffect } from 'react';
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
  Dimensions,
} from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { useCategoryStore } from '../store/useCategoryStore';
import { generateId } from '../utils/formatters';
import { Category } from '../models/types';

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  editCategory?: Category | null; // If provided, we're editing
}

// Curated emoji library grouped by type
const EMOJI_GROUPS: { title: string; emojis: string[] }[] = [
  {
    title: 'Food & Drink',
    emojis: ['🍕', '🍔', '🍟', '🌮', '🍜', '🍣', '🍰', '☕', '🍺', '🥗', '🧁', '🍩', '🍎', '🥑', '🍳'],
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
    emojis: ['🏠', '🛋️', '🛏️', '🧹', '🪴', '🔧', '🔑', '🏡', '🪑', '🖼️', '💡', '🧺'],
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
  '#FF6B6B', '#FF8A65', '#FFB347', '#FFD93D',
  '#6BCB77', '#4ECDC4', '#00D4B8', '#00B89F',
  '#60A5FA', '#6C63FF', '#8B5CF6', '#A78BFA',
  '#F472B6', '#E8405A', '#94A3B8', '#78716C',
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

  const isEditing = !!editCategory;

  useEffect(() => {
    if (editCategory) {
      setName(editCategory.name);
      setIcon(editCategory.icon);
      setColor(editCategory.color);
      setBudgetCap(editCategory.budgetCap ? editCategory.budgetCap.toString() : '');
    } else {
      resetForm();
    }
  }, [editCategory, visible]);

  const resetForm = () => {
    setName('');
    setIcon('📌');
    setColor('#6C63FF');
    setBudgetCap('');
    setCustomHex('');
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter a category name.');
      return;
    }

    const parsedBudget = budgetCap ? parseFloat(budgetCap) : null;
    if (budgetCap && (!parsedBudget || parsedBudget <= 0)) {
      Alert.alert('Invalid Budget', 'Please enter a valid budget amount or leave it empty.');
      return;
    }

    if (isEditing && editCategory) {
      updateCategory(editCategory.id, {
        name: name.trim(),
        icon,
        color,
        budgetCap: parsedBudget,
      });
    } else {
      const newCategory: Category = {
        id: generateId(),
        name: name.trim(),
        icon,
        color,
        budgetCap: parsedBudget,
        isDefault: false,
        createdAt: Date.now(),
      };
      addCategory(newCategory);
    }

    resetForm();
    onClose();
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
            deleteCategory(editCategory.id);
            resetForm();
            onClose();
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

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.surface },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={onClose}>
                <Text style={[styles.cancelBtn, { color: colors.textMuted }]}>
                  Cancel
                </Text>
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
                <View
                  style={[
                    styles.previewBubble,
                    { backgroundColor: color + '20' },
                  ]}
                >
                  <Text style={styles.previewIcon}>{icon}</Text>
                </View>
                <Text
                  style={[
                    styles.previewName,
                    { color: name ? colors.text : colors.textMuted },
                  ]}
                >
                  {name || 'Category Name'}
                </Text>
                <View style={[styles.previewDot, { backgroundColor: color }]} />
              </View>

              {/* Name Input */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  NAME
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
                  placeholder="e.g. Groceries, Rent, Freelance"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  maxLength={30}
                />
              </View>

              {/* Icon Picker */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  ICON
                </Text>
                {EMOJI_GROUPS.map((group) => (
                  <View key={group.title} style={styles.emojiGroup}>
                    <Text style={[styles.emojiGroupTitle, { color: colors.textMuted }]}>
                      {group.title}
                    </Text>
                    <View style={styles.emojiGrid}>
                      {group.emojis.map((emoji) => (
                        <TouchableOpacity
                          key={emoji}
                          onPress={() => setIcon(emoji)}
                          style={[
                            styles.emojiCell,
                            icon === emoji && {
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
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  COLOR
                </Text>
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
                      {color === swatch && (
                        <Text style={styles.colorCheck}>✓</Text>
                      )}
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
                <Text style={styles.saveBigBtnText}>
                  {icon} {isEditing ? 'Update Category' : 'Create Category'}
                </Text>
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
  previewIcon: {
    fontSize: 32,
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
  // Save
  saveBigBtn: {
    paddingVertical: 16,
    borderRadius: Radii.input,
    alignItems: 'center',
    marginTop: Spacing.sm,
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
});
