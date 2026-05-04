/**
 * FinTrack Pro — Modal list to pick currency code and symbol (matches app card styling).
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { CurrencyOption } from '../constants/currencies';

interface CurrencyPickerModalProps {
  visible: boolean;
  options: CurrencyOption[];
  selectedCode: string;
  onSelect: (opt: CurrencyOption) => void;
  onClose: () => void;
}

/**
 * Function: CurrencyPickerModal
 * Purpose: Presents a dismissible modal so the user can choose one currency from the provided list.
 *
 * Code Flow:
 * 1. If not visible, render null.
 * 2. Render a Modal with dimmed backdrop and centered sheet using theme colors.
 * 3. FlatList renders each option row; tapping a row calls onSelect then onClose.
 * 4. Backdrop tap and Close button call onClose only.
 */
export const CurrencyPickerModal: React.FC<CurrencyPickerModalProps> = ({
  visible,
  options,
  selectedCode,
  onSelect,
  onClose,
}) => {
  const { colors } = useTheme();

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.sheet,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sheetTitle, { color: colors.text }]}>Currency</Text>
              <FlatList
                data={options}
                keyExtractor={(item) => item.code}
                style={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const selected = item.code === selectedCode;
                  return (
                    <TouchableOpacity
                      onPress={() => {
                        onSelect(item);
                        onClose();
                      }}
                      style={[
                        styles.row,
                        {
                          backgroundColor: selected ? colors.accent + '18' : colors.surface2,
                          borderColor: selected ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.rowSymbol}>{item.symbol}</Text>
                      <View style={styles.rowText}>
                        <Text style={[styles.rowCode, { color: colors.text }]}>{item.code}</Text>
                        <Text style={[styles.rowLabel, { color: colors.textMuted }]}>
                          {item.label}
                        </Text>
                      </View>
                      {selected && (
                        <Text style={[styles.check, { color: colors.accent }]}>✓</Text>
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
              <TouchableOpacity
                onPress={onClose}
                style={[styles.closeBtn, { backgroundColor: colors.surface2 }]}
              >
                <Text style={[styles.closeBtnText, { color: colors.textMuted }]}>Close</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: 32,
  },
  sheet: {
    borderRadius: Radii.card,
    borderWidth: 1,
    maxHeight: '72%',
    paddingBottom: Spacing.md,
  },
  sheetTitle: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  list: {
    paddingHorizontal: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: Radii.input,
    borderWidth: 1,
    marginBottom: 8,
  },
  rowSymbol: {
    fontSize: 22,
    width: 40,
    textAlign: 'center',
    marginRight: 8,
  },
  rowText: {
    flex: 1,
  },
  rowCode: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
  rowLabel: {
    fontSize: FontSizes.caption,
    marginTop: 2,
  },
  check: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    paddingVertical: 12,
    borderRadius: Radii.input,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
  },
});
