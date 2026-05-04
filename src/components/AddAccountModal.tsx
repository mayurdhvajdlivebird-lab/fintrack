/**
 * FinTrack Pro — Add / Edit Account Modal
 * Name, emoji, color, active flag; default account cannot be deleted.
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
  Switch,
} from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { useAccountStore } from '../store/useAccountStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { generateId } from '../utils/formatters';
import { Account } from '../models/types';
import { CategoryColorPickerModal } from './CategoryColorPickerModal';

interface AddAccountModalProps {
  visible: boolean;
  onClose: () => void;
  editAccount?: Account | null;
}

const COLOR_SWATCHES = [
  '#FF6B6B',
  '#4ECDC4',
  '#6C63FF',
  '#8B5CF6',
  '#F59E0B',
  '#34D399',
  '#60A5FA',
  '#94A3B8',
  '#E8405A',
  '#00D4B8',
];

const ACCOUNT_EMOJIS = ['💳', '🏦', '💵', '🏧', '📱', '💼', '🏠', '🎯', '💰', '📊', '✨'];

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  visible,
  onClose,
  editAccount,
}) => {
  const { colors } = useTheme();
  const accounts = useAccountStore((s) => s.accounts);
  const addAccount = useAccountStore((s) => s.addAccount);
  const updateAccount = useAccountStore((s) => s.updateAccount);
  const deleteAccount = useAccountStore((s) => s.deleteAccount);
  const reassignTransactionsAccount = useTransactionStore((s) => s.reassignTransactionsAccount);

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💳');
  const [color, setColor] = useState('#6C63FF');
  const [isActive, setIsActive] = useState(true);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const isEditing = !!editAccount;

  /**
   * Function: resetForm
   * Purpose: Clears modal fields to defaults for “add” mode.
   *
   * Code Flow:
   * 1. Reset strings and booleans to initial template values.
   * 2. Close the nested color picker flag.
   */
  const resetForm = () => {
    setName('');
    setIcon('💳');
    setColor('#6C63FF');
    setIsActive(true);
    setShowColorPicker(false);
  };

  useEffect(() => {
    if (!visible) return;
    if (editAccount) {
      setName(editAccount.name);
      setIcon(editAccount.icon);
      setColor(editAccount.color);
      setIsActive(editAccount.isActive);
    } else {
      resetForm();
    }
  }, [editAccount, visible]);

  /**
   * Function: closeModal
   * Purpose: Dismisses the modal and resets local state when not editing.
   *
   * Code Flow:
   * 1. Turn off color picker.
   * 2. If not editing, call `resetForm`.
   * 3. Invoke `onClose` for the parent.
   */
  const closeModal = () => {
    setShowColorPicker(false);
    if (!editAccount) resetForm();
    onClose();
  };

  /**
   * Function: handleSave
   * Purpose: Validates input then creates or updates an account in the store.
   *
   * Code Flow:
   * 1. Trim name; if empty, alert and return.
   * 2. If editing, call `updateAccount` with id and partial fields.
   * 3. Else build a new `Account` with `generateId`, timestamps, `isDefault: false`, and `addAccount`.
   * 4. Call `closeModal`.
   */
  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Name required', 'Please enter an account name.');
      return;
    }
    const now = Date.now();
    if (editAccount) {
      void updateAccount(editAccount.id, {
        name: trimmed,
        icon,
        color,
        isActive,
      });
    } else {
      const next: Account = {
        id: generateId(),
        name: trimmed,
        icon,
        color,
        isActive,
        isDefault: false,
        createdAt: now,
      };
      void addAccount(next);
    }
    closeModal();
  };

  /**
   * Function: handleDelete
   * Purpose: Confirms deletion, reassigns transactions to the default account, then removes the account.
   *
   * Code Flow:
   * 1. Guard if not editing or account is default — return.
   * 2. Resolve default account id from `accounts`; if missing, alert and return.
   * 3. Show destructive `Alert`; on confirm await `reassignTransactionsAccount` then `deleteAccount`, then `closeModal`.
   */
  const handleDelete = () => {
    if (!editAccount || editAccount.isDefault) return;
    const defaultAcc = accounts.find((a) => a.isDefault);
    if (!defaultAcc) {
      Alert.alert('Cannot delete', 'No default account is configured.');
      return;
    }
    Alert.alert(
      'Delete account?',
      'All transactions in this account will be moved to your default account.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              await reassignTransactionsAccount(editAccount.id, defaultAcc.id);
              await deleteAccount(editAccount.id);
              closeModal();
            })();
          },
        },
      ],
    );
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={closeModal}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={closeModal} />
        <View
          style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.title, { color: colors.text }]}>
              {isEditing ? 'Edit account' : 'New account'}
            </Text>

            <Text style={[styles.label, { color: colors.textMuted }]}>NAME</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="e.g. Chase Checking"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>ICON</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.emojiRow}
            >
              {ACCOUNT_EMOJIS.map((e) => (
                <TouchableOpacity
                  key={e}
                  onPress={() => setIcon(e)}
                  style={[
                    styles.emojiChip,
                    {
                      backgroundColor: icon === e ? color + '30' : colors.surface2,
                      borderColor: icon === e ? color : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.emojiTxt}>{e}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.label, { color: colors.textMuted }]}>COLOR</Text>
            <View style={styles.colorRow}>
              {COLOR_SWATCHES.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c, borderColor: color === c ? colors.text : 'transparent' },
                  ]}
                />
              ))}
              <TouchableOpacity
                onPress={() => setShowColorPicker(true)}
                style={[styles.customColorBtn, { borderColor: colors.border }]}
              >
                <Text style={[styles.customColorBtnText, { color: colors.accent }]}>Custom</Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.activeRow,
                { backgroundColor: colors.surface2, borderColor: colors.border },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.activeTitle, { color: colors.text }]}>Active</Text>
                <Text style={[styles.activeSub, { color: colors.textMuted }]}>
                  Inactive accounts stay in data but are hidden from the main dashboard.
                </Text>
              </View>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ true: colors.accent, false: colors.surface2 }}
                thumbColor="#FFF"
              />
            </View>

            {editAccount?.isDefault ? (
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                This is your default account — it cannot be deleted.
              </Text>
            ) : null}

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.saveBtnText}>
                {isEditing ? 'Save changes' : 'Create account'}
              </Text>
            </TouchableOpacity>

            {isEditing && !editAccount?.isDefault ? (
              <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
                <Text style={[styles.deleteBtnText, { color: colors.red }]}>Delete account</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity onPress={closeModal} style={styles.cancelWrap}>
              <Text style={[styles.cancelText, { color: colors.textMuted }]}>Cancel</Text>
            </TouchableOpacity>

            <View style={{ height: 32 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <CategoryColorPickerModal
        visible={showColorPicker}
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
          setShowColorPicker(false);
        }}
        onDismiss={() => setShowColorPicker(false)}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    maxHeight: '88%',
    paddingHorizontal: Spacing.lg,
  },
  handleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  handle: { width: 40, height: 4, borderRadius: 2 },
  title: {
    fontSize: FontSizes.h3,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: FontSizes.label,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.chip,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: FontSizes.bodySmall,
  },
  emojiRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
    marginBottom: Spacing.sm,
  },
  emojiChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiTxt: { fontSize: 22 },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
  },
  customColorBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.chip,
    borderWidth: 1,
  },
  customColorBtnText: { fontSize: FontSizes.caption, fontWeight: '600' },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.card,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  activeTitle: { fontSize: FontSizes.bodySmall, fontWeight: '600' },
  activeSub: { fontSize: FontSizes.caption, marginTop: 4, maxWidth: '88%' },
  hint: { fontSize: FontSizes.caption, marginBottom: Spacing.sm },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: Radii.chip,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  saveBtnText: { color: '#FFF', fontSize: FontSizes.bodySmall, fontWeight: '700' },
  deleteBtn: { alignItems: 'center', marginTop: Spacing.md },
  deleteBtnText: { fontSize: FontSizes.bodySmall, fontWeight: '600' },
  cancelWrap: { alignItems: 'center', marginTop: Spacing.md },
  cancelText: { fontSize: FontSizes.bodySmall, fontWeight: '500' },
});
