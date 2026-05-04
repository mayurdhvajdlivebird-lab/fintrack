/**
 * FinTrack Pro — Add Transaction Sheet
 * Full-featured modal for adding income/expense transactions.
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
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { useCategoryStore } from '../store/useCategoryStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { generateId } from '../utils/formatters';
import { Transaction } from '../models/types';

interface AddTransactionSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const AddTransactionSheet: React.FC<AddTransactionSheetProps> = ({
  visible,
  onClose,
}) => {
  const { colors } = useTheme();
  const categories = useCategoryStore((s) => s.categories);
  const addTransaction = useTransactionStore((s) => s.addTransaction);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);

  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');

  const slideAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      slideAnim.setValue(0);
    }
  }, [visible]);

  // Filter categories by type context
  const filteredCategories = categories;

  const resetForm = () => {
    setAmount('');
    setSelectedCategoryId('');
    setNote('');
    setSelectedDate(new Date());
    setRecurring('none');
    setType('expense');
  };

  const handleSave = () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (!selectedCategoryId) {
      Alert.alert('Select Category', 'Please select a category for this transaction.');
      return;
    }

    const now = Date.now();
    const transaction: Transaction = {
      id: generateId(),
      amount: parsedAmount,
      type,
      categoryId: selectedCategoryId,
      note: note.trim(),
      date: selectedDate.toISOString(),
      attachments: [],
      recurring,
      createdAt: now,
      updatedAt: now,
    };

    addTransaction(transaction);
    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Numpad
  const handleNumpad = (key: string) => {
    if (key === 'backspace') {
      setAmount((prev) => prev.slice(0, -1));
    } else if (key === '.') {
      if (!amount.includes('.')) {
        setAmount((prev) => (prev === '' ? '0.' : prev + '.'));
      }
    } else {
      // Limit decimal places to 2
      const parts = amount.split('.');
      if (parts.length === 2 && parts[1].length >= 2) return;
      setAmount((prev) => prev + key);
    }
  };

  const numpadKeys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'backspace'],
  ];

  const recurringOptions: { key: typeof recurring; label: string }[] = [
    { key: 'none', label: 'One-time' },
    { key: 'daily', label: 'Daily' },
    { key: 'weekly', label: 'Weekly' },
    { key: 'monthly', label: 'Monthly' },
  ];

  if (!visible) return null;

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                transform: [{ translateY }],
              },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={handleClose}>
                <Text style={[styles.cancelBtn, { color: colors.textMuted }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <Text style={[styles.title, { color: colors.text }]}>
                Add Transaction
              </Text>
              <TouchableOpacity onPress={handleSave}>
                <Text style={[styles.saveBtn, { color: colors.accent }]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>

            {/* Handle bar */}
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Type Toggle */}
              <View
                style={[
                  styles.toggleRow,
                  { backgroundColor: colors.surface2, borderColor: colors.border },
                ]}
              >
                <TouchableOpacity
                  onPress={() => setType('expense')}
                  style={[
                    styles.toggleBtn,
                    type === 'expense' && {
                      backgroundColor: colors.red + '20',
                    },
                  ]}
                >
                  <Text style={styles.toggleEmoji}>💸</Text>
                  <Text
                    style={[
                      styles.toggleText,
                      {
                        color:
                          type === 'expense' ? colors.red : colors.textMuted,
                        fontWeight: type === 'expense' ? '700' : '500',
                      },
                    ]}
                  >
                    Expense
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setType('income')}
                  style={[
                    styles.toggleBtn,
                    type === 'income' && {
                      backgroundColor: colors.teal + '20',
                    },
                  ]}
                >
                  <Text style={styles.toggleEmoji}>💰</Text>
                  <Text
                    style={[
                      styles.toggleText,
                      {
                        color:
                          type === 'income' ? colors.teal : colors.textMuted,
                        fontWeight: type === 'income' ? '700' : '500',
                      },
                    ]}
                  >
                    Income
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Amount Display */}
              <View style={styles.amountSection}>
                <Text style={[styles.amountLabel, { color: colors.textMuted }]}>
                  Amount
                </Text>
                <View style={styles.amountRow}>
                  <Text
                    style={[
                      styles.currencySign,
                      { color: type === 'income' ? colors.teal : colors.red },
                    ]}
                  >
                    {currencySymbol}
                  </Text>
                  <Text
                    style={[
                      styles.amountValue,
                      {
                        color: colors.text,
                        opacity: amount ? 1 : 0.3,
                      },
                    ]}
                  >
                    {amount || '0'}
                  </Text>
                </View>
              </View>

              {/* Numpad */}
              <View style={styles.numpad}>
                {numpadKeys.map((row, rowIdx) => (
                  <View key={rowIdx} style={styles.numpadRow}>
                    {row.map((key) => (
                      <TouchableOpacity
                        key={key}
                        onPress={() => handleNumpad(key)}
                        activeOpacity={0.6}
                        style={[
                          styles.numpadKey,
                          { backgroundColor: colors.surface2 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.numpadKeyText,
                            { color: colors.text },
                          ]}
                        >
                          {key === 'backspace' ? '⌫' : key}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>

              {/* Category Picker */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  CATEGORY
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.catScroll}
                >
                  {filteredCategories.map((cat) => {
                    const isSelected = selectedCategoryId === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        onPress={() => setSelectedCategoryId(cat.id)}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor: isSelected
                              ? cat.color + '25'
                              : colors.surface2,
                            borderColor: isSelected ? cat.color : colors.border,
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                      >
                        <Text style={styles.catChipIcon}>{cat.icon}</Text>
                        <Text
                          style={[
                            styles.catChipName,
                            {
                              color: isSelected ? cat.color : colors.textMuted,
                              fontWeight: isSelected ? '600' : '400',
                            },
                          ]}
                          numberOfLines={1}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Note Input */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  NOTE
                </Text>
                <TextInput
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: colors.surface2,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="What was this for?"
                  placeholderTextColor={colors.textMuted}
                  value={note}
                  onChangeText={setNote}
                  multiline
                  numberOfLines={2}
                />
              </View>

              {/* Recurring */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  RECURRING
                </Text>
                <View style={styles.recurringRow}>
                  {recurringOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      onPress={() => setRecurring(opt.key)}
                      style={[
                        styles.recurringChip,
                        {
                          backgroundColor:
                            recurring === opt.key
                              ? colors.accent + '20'
                              : colors.surface2,
                          borderColor:
                            recurring === opt.key ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.recurringChipText,
                          {
                            color:
                              recurring === opt.key
                                ? colors.accent
                                : colors.textMuted,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                onPress={handleSave}
                activeOpacity={0.85}
                style={[
                  styles.saveBigBtn,
                  {
                    backgroundColor:
                      type === 'income' ? colors.teal : colors.red,
                  },
                ]}
              >
                <Text style={styles.saveBigBtnText}>
                  {type === 'income' ? '💰 Add Income' : '💸 Add Expense'}
                </Text>
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const { width: SCREEN_W } = Dimensions.get('window');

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
    maxHeight: '95%',
    minHeight: '70%',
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
  // Type toggle
  toggleRow: {
    flexDirection: 'row',
    borderRadius: Radii.input,
    padding: 4,
    marginBottom: Spacing.lg,
    borderWidth: 1,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: Radii.small,
    gap: 6,
  },
  toggleEmoji: {
    fontSize: 18,
  },
  toggleText: {
    fontSize: FontSizes.bodySmall,
  },
  // Amount
  amountSection: {
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  amountLabel: {
    fontSize: FontSizes.caption,
    fontWeight: '500',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currencySign: {
    fontSize: 28,
    fontWeight: '600',
    marginRight: 4,
  },
  amountValue: {
    fontSize: 48,
    fontWeight: '700',
  },
  // Numpad
  numpad: {
    marginBottom: Spacing.xl,
  },
  numpadRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },
  numpadKey: {
    width: (SCREEN_W - 32 - 30) / 3,
    maxWidth: 110,
    height: 52,
    borderRadius: Radii.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numpadKeyText: {
    fontSize: 22,
    fontWeight: '500',
  },
  // Sections
  section: {
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  catScroll: {
    gap: 8,
    paddingRight: 8,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: Radii.chip,
    gap: 6,
  },
  catChipIcon: {
    fontSize: 18,
  },
  catChipName: {
    fontSize: FontSizes.caption,
    maxWidth: 80,
  },
  noteInput: {
    borderRadius: Radii.input,
    borderWidth: 1,
    padding: 14,
    fontSize: FontSizes.bodySmall,
    minHeight: 60,
    textAlignVertical: 'top',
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
});
