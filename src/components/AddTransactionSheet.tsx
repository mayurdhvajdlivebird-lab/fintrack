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
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { useCategoryStore } from '../store/useCategoryStore';
import { useAccountStore } from '../store/useAccountStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { DEFAULT_ACCOUNT_ID } from '../constants/defaultAccounts';
import { generateId } from '../utils/formatters';
import {
  mergeCalendarDateInto,
  mergeClockTimeInto,
} from '../utils/transactionDateDisplay';
import { Transaction } from '../models/types';
import { CategoryIcon } from './CategoryIcon';

interface AddTransactionSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const AddTransactionSheet: React.FC<AddTransactionSheetProps> = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const categories = useCategoryStore((s) => s.categories);
  const accounts = useAccountStore((s) => s.accounts);
  const addTransaction = useTransactionStore((s) => s.addTransaction);
  const currencySymbol = useSettingsStore((s) => s.currencySymbol);

  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState(DEFAULT_ACCOUNT_ID);
  const [note, setNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  /** Android: which native dialog is open. iOS uses `iosPickerOpen` + `iosPickerMode`. */
  const [androidPickerMode, setAndroidPickerMode] = useState<null | 'date' | 'time'>(
    null,
  );
  const [iosPickerOpen, setIosPickerOpen] = useState(false);
  const [iosPickerMode, setIosPickerMode] = useState<'date' | 'time'>('date');
  /** Web: editable local date-time string (community picker does not support web). */
  const [webDraft, setWebDraft] = useState('');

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

  useEffect(() => {
    const valid = categories.filter((c) => {
      const scope = c.appliesTo ?? 'all';
      return scope === 'all' || scope === type;
    });
    if (selectedCategoryId && !valid.some((c) => c.id === selectedCategoryId)) {
      setSelectedCategoryId('');
    }
  }, [type, categories, selectedCategoryId]);

  const activeAccounts = accounts.filter((a) => a.isActive);

  /**
   * Function: resolveActiveAccountSelection
   * Purpose: Keeps `selectedAccountId` on an active account whenever the sheet is visible and account list changes.
   *
   * Code Flow:
   * 1. If the sheet is not visible, return early.
   * 2. Build the list of active accounts and a fallback id (default active, else first active, else `DEFAULT_ACCOUNT_ID`).
   * 3. If the current selection is still in the active set, keep it; otherwise set state to the fallback.
   */
  useEffect(() => {
    if (!visible) return;
    const act = accounts.filter((a) => a.isActive);
    const fallback =
      act.find((a) => a.isDefault)?.id ?? act[0]?.id ?? DEFAULT_ACCOUNT_ID;
    const ids = new Set(act.map((a) => a.id));
    setSelectedAccountId((prev) => (ids.has(prev) ? prev : fallback));
  }, [visible, accounts]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return;
    setWebDraft(dayjs(selectedDate).format('YYYY-MM-DDTHH:mm'));
  }, [visible, selectedDate]);

  // Categories from store; respect appliesTo so income/expense lists stay relevant.
  const filteredCategories = categories.filter((c) => {
    const scope = c.appliesTo ?? 'all';
    return scope === 'all' || scope === type;
  });

  const resetForm = () => {
    setAmount('');
    setSelectedCategoryId('');
    setSelectedAccountId(DEFAULT_ACCOUNT_ID);
    setNote('');
    setSelectedDate(new Date());
    setRecurring('none');
    setType('expense');
    setAndroidPickerMode(null);
    setIosPickerOpen(false);
  };

  /**
   * Function: openDatePicker
   * Purpose: Opens the platform date picker without changing the current time-of-day.
   *
   * Code Flow:
   * 1. On web, do nothing (date/time is edited via `webDraft` TextInput).
   * 2. On Android, set `androidPickerMode` to `"date"` so `DateTimePicker` renders the system date dialog.
   * 3. On iOS, set `iosPickerMode` to `"date"`, open `iosPickerOpen`, and present the spinner inside a nested Modal.
   */
  const openDatePicker = () => {
    if (Platform.OS === 'web') return;
    if (Platform.OS === 'android') {
      setAndroidPickerMode('date');
      return;
    }
    setIosPickerMode('date');
    setIosPickerOpen(true);
  };

  /**
   * Function: openTimePicker
   * Purpose: Opens the platform time picker without changing the calendar day.
   *
   * Code Flow:
   * 1. On web, no-op (web uses text field).
   * 2. On Android, set `androidPickerMode` to `"time"` for the native time dialog.
   * 3. On iOS, set mode to `"time"` and show the nested Modal spinner.
   */
  const openTimePicker = () => {
    if (Platform.OS === 'web') return;
    if (Platform.OS === 'android') {
      setAndroidPickerMode('time');
      return;
    }
    setIosPickerMode('time');
    setIosPickerOpen(true);
  };

  /**
   * Function: handleAndroidDateTimeChange
   * Purpose: Applies the user’s choice from the Android system date/time dialog and closes it.
   *
   * Code Flow:
   * 1. Read the active `androidPickerMode` then clear it so the dialog unmounts.
   * 2. If the event is not `set` or there is no picked Date, return.
   * 3. If mode was `date`, call `mergeCalendarDateInto` into `setSelectedDate`.
   * 4. If mode was `time`, call `mergeClockTimeInto` into `setSelectedDate`.
   */
  const handleAndroidDateTimeChange = (
    event: DateTimePickerEvent,
    date?: Date,
  ) => {
    const mode = androidPickerMode;
    setAndroidPickerMode(null);
    if (event.type !== 'set' || !date || !mode) return;
    setSelectedDate((prev) =>
      mode === 'date' ? mergeCalendarDateInto(prev, date) : mergeClockTimeInto(prev, date),
    );
  };

  /**
   * Function: handleIosPickerChange
   * Purpose: Keeps `selectedDate` in sync while the user spins the iOS wheel picker.
   *
   * Code Flow:
   * 1. If no Date from the picker, return.
   * 2. If `iosPickerMode` is `date`, merge calendar parts via `mergeCalendarDateInto`.
   * 3. Otherwise merge clock parts via `mergeClockTimeInto`.
   */
  const handleIosPickerChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (!date) return;
    setSelectedDate((prev) =>
      iosPickerMode === 'date'
        ? mergeCalendarDateInto(prev, date)
        : mergeClockTimeInto(prev, date),
    );
  };

  /**
   * Function: commitWebDraftToDate
   * Purpose: Parses `webDraft` on blur and updates `selectedDate`, or reverts the field if invalid.
   *
   * Code Flow:
   * 1. Trim `webDraft` and parse with dayjs.
   * 2. If valid, `setSelectedDate` to the parsed Date.
   * 3. If invalid, reset `webDraft` from the current `selectedDate` so the UI self-heals.
   */
  const commitWebDraftToDate = () => {
    const parsed = dayjs(webDraft.trim());
    if (parsed.isValid()) {
      setSelectedDate(parsed.toDate());
    } else {
      setWebDraft(dayjs(selectedDate).format('YYYY-MM-DDTHH:mm'));
    }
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

    let transactionInstant = selectedDate;
    if (Platform.OS === 'web') {
      const parsedInstant = dayjs(webDraft.trim());
      if (!parsedInstant.isValid()) {
        Alert.alert(
          'Invalid date & time',
          'Use format YYYY-MM-DDTHH:mm (24-hour), e.g. 2026-05-04T15:30.',
        );
        return;
      }
      transactionInstant = parsedInstant.toDate();
    }

    const now = Date.now();
    const transaction: Transaction = {
      id: generateId(),
      amount: parsedAmount,
      type,
      categoryId: selectedCategoryId,
      accountId: selectedAccountId,
      note: note.trim(),
      date: transactionInstant.toISOString(),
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
    setIosPickerOpen(false);
    setAndroidPickerMode(null);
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
                <Text style={[styles.cancelBtn, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.title, { color: colors.text }]}>Add Transaction</Text>
              <TouchableOpacity onPress={handleSave}>
                <Text style={[styles.saveBtn, { color: colors.accent }]}>Save</Text>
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
                        color: type === 'expense' ? colors.red : colors.textMuted,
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
                        color: type === 'income' ? colors.teal : colors.textMuted,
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
                <Text style={[styles.amountLabel, { color: colors.textMuted }]}>Amount</Text>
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
                        style={[styles.numpadKey, { backgroundColor: colors.surface2 }]}
                      >
                        <Text style={[styles.numpadKeyText, { color: colors.text }]}>
                          {key === 'backspace' ? '⌫' : key}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>

              {/* Date & time */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                  DATE & TIME
                </Text>
                {Platform.OS === 'web' ? (
                  <>
                    <TextInput
                      style={[
                        styles.noteInput,
                        {
                          backgroundColor: colors.surface2,
                          color: colors.text,
                          borderColor: colors.border,
                        },
                      ]}
                      value={webDraft}
                      onChangeText={setWebDraft}
                      onBlur={commitWebDraftToDate}
                      placeholder="YYYY-MM-DDTHH:mm"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <Text style={[styles.webHint, { color: colors.textMuted }]}>
                      Local date and time (24h). Example: 2026-05-04T15:30
                    </Text>
                  </>
                ) : (
                  <View style={styles.dateTimeRows}>
                    <TouchableOpacity
                      onPress={openDatePicker}
                      activeOpacity={0.7}
                      style={[
                        styles.dateTimeRow,
                        {
                          backgroundColor: colors.surface2,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.dateTimeEmoji}>📅</Text>
                      <View style={styles.dateTimeTextCol}>
                        <Text style={[styles.dateTimeLabel, { color: colors.textMuted }]}>
                          Date
                        </Text>
                        <Text style={[styles.dateTimeValue, { color: colors.text }]}>
                          {dayjs(selectedDate).format('ddd, D MMM YYYY')}
                        </Text>
                      </View>
                      <Text style={[styles.dateTimeChevron, { color: colors.textMuted }]}>›</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={openTimePicker}
                      activeOpacity={0.7}
                      style={[
                        styles.dateTimeRow,
                        {
                          backgroundColor: colors.surface2,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.dateTimeEmoji}>🕐</Text>
                      <View style={styles.dateTimeTextCol}>
                        <Text style={[styles.dateTimeLabel, { color: colors.textMuted }]}>
                          Time
                        </Text>
                        <Text style={[styles.dateTimeValue, { color: colors.text }]}>
                          {dayjs(selectedDate).format('h:mm a')}
                        </Text>
                      </View>
                      <Text style={[styles.dateTimeChevron, { color: colors.textMuted }]}>›</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Category Picker */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>CATEGORY</Text>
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
                            backgroundColor: isSelected ? cat.color + '25' : colors.surface2,
                            borderColor: isSelected ? cat.color : colors.border,
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                      >
                        <CategoryIcon icon={cat.icon} iconImageUri={cat.iconImageUri} size={18} />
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

              {/* Account Picker */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>ACCOUNT</Text>
                {activeAccounts.length === 0 ? (
                  <Text style={[styles.accountEmpty, { color: colors.textMuted }]}>
                    No active accounts — activate one in Settings → Manage accounts.
                  </Text>
                ) : (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.catScroll}
                  >
                    {activeAccounts.map((acc) => {
                      const isSelected = selectedAccountId === acc.id;
                      return (
                        <TouchableOpacity
                          key={acc.id}
                          onPress={() => setSelectedAccountId(acc.id)}
                          style={[
                            styles.catChip,
                            {
                              backgroundColor: isSelected ? acc.color + '25' : colors.surface2,
                              borderColor: isSelected ? acc.color : colors.border,
                              borderWidth: isSelected ? 2 : 1,
                            },
                          ]}
                        >
                          <Text style={styles.accChipEmoji}>{acc.icon}</Text>
                          <Text
                            style={[
                              styles.catChipName,
                              {
                                color: isSelected ? acc.color : colors.textMuted,
                                fontWeight: isSelected ? '600' : '400',
                              },
                            ]}
                            numberOfLines={1}
                          >
                            {acc.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </View>

              {/* Note Input */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>NOTE</Text>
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
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>RECURRING</Text>
                <View style={styles.recurringRow}>
                  {recurringOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      onPress={() => setRecurring(opt.key)}
                      style={[
                        styles.recurringChip,
                        {
                          backgroundColor:
                            recurring === opt.key ? colors.accent + '20' : colors.surface2,
                          borderColor: recurring === opt.key ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.recurringChipText,
                          {
                            color: recurring === opt.key ? colors.accent : colors.textMuted,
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
                    backgroundColor: type === 'income' ? colors.teal : colors.red,
                  },
                ]}
              >
                <Text style={styles.saveBigBtnText}>
                  {type === 'income' ? '💰 Add Income' : '💸 Add Expense'}
                </Text>
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>

            {Platform.OS === 'android' && androidPickerMode ? (
              <DateTimePicker
                value={selectedDate}
                mode={androidPickerMode}
                display="default"
                onChange={handleAndroidDateTimeChange}
              />
            ) : null}
          </Animated.View>
        </KeyboardAvoidingView>

        {Platform.OS === 'ios' && iosPickerOpen ? (
          <Modal
            transparent
            animationType="fade"
            visible
            statusBarTranslucent
            onRequestClose={() => setIosPickerOpen(false)}
          >
            <View style={styles.iosPickerOverlay}>
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={1}
                onPress={() => setIosPickerOpen(false)}
              />
              <View
                style={[
                  styles.iosPickerCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.iosPickerTitle, { color: colors.text }]}>
                  {iosPickerMode === 'date' ? 'Select date' : 'Select time'}
                </Text>
                <DateTimePicker
                  value={selectedDate}
                  mode={iosPickerMode}
                  display="spinner"
                  themeVariant={isDark ? 'dark' : 'light'}
                  onChange={handleIosPickerChange}
                />
                <TouchableOpacity
                  onPress={() => setIosPickerOpen(false)}
                  style={[styles.iosPickerDone, { backgroundColor: colors.accent }]}
                >
                  <Text style={styles.iosPickerDoneText}>Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        ) : null}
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
  accChipEmoji: {
    fontSize: 18,
  },
  accountEmpty: {
    fontSize: FontSizes.caption,
    lineHeight: 20,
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
  dateTimeRows: {
    gap: 10,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.input,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  dateTimeEmoji: {
    fontSize: 22,
    marginRight: 12,
  },
  dateTimeTextCol: {
    flex: 1,
  },
  dateTimeLabel: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    marginBottom: 2,
  },
  dateTimeValue: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
  },
  dateTimeChevron: {
    fontSize: 22,
    fontWeight: '300',
  },
  webHint: {
    fontSize: FontSizes.label,
    marginTop: 6,
  },
  iosPickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  iosPickerCard: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    paddingBottom: 28,
    paddingTop: 16,
    alignItems: 'stretch',
  },
  iosPickerTitle: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  iosPickerDone: {
    marginHorizontal: Spacing.screenPadding,
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: Radii.input,
    alignItems: 'center',
  },
  iosPickerDoneText: {
    color: '#FFFFFF',
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
});
