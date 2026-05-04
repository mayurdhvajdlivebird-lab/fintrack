/**
 * FinTrack Pro — Full-screen modal with RGB sliders for custom category colors.
 */

import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Platform,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { FontSizes, Spacing, Radii } from '../theme/typography';
import { hexToRgb, rgbToHex } from '../utils/colorHexRgb';

type ThemeColors = {
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
};

interface CategoryColorPickerModalProps {
  visible: boolean;
  initialHex: string;
  themeColors: ThemeColors;
  onConfirm: (hex: string) => void;
  onDismiss: () => void;
}

/**
 * Function: CategoryColorPickerModal
 * Purpose: Lets the user tune red, green, and blue and confirm a hex color for a category.
 *
 * Code Flow:
 * 1. When `visible` becomes true, parse `initialHex` via hexToRgb into local r/g/b state (fallback to accent blue).
 * 2. Render a Modal with three Slider controls and a live preview swatch built from rgbToHex.
 * 3. On Confirm, call onConfirm with the current rgbToHex value then onDismiss.
 * 4. On Cancel or overlay press, call onDismiss without persisting a new color from this flow (parent owns apply).
 */
export const CategoryColorPickerModal: React.FC<CategoryColorPickerModalProps> = ({
  visible,
  initialHex,
  themeColors,
  onConfirm,
  onDismiss,
}) => {
  const [r, setR] = useState(108);
  const [g, setG] = useState(99);
  const [b, setB] = useState(255);

  useEffect(() => {
    if (!visible) return;
    const parsed = hexToRgb(initialHex);
    if (parsed) {
      setR(parsed.r);
      setG(parsed.g);
      setB(parsed.b);
    }
  }, [visible, initialHex]);

  const previewHex = rgbToHex(r, g, b);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onDismiss}
    >
      <TouchableWithoutFeedback onPress={onDismiss}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.sheet, { backgroundColor: themeColors.surface }]}>
          <Text style={[styles.title, { color: themeColors.text }]}>Custom color</Text>
          <Text style={[styles.sub, { color: themeColors.textMuted }]}>
            Adjust sliders, then tap Apply.
          </Text>

          <View
            style={[
              styles.preview,
              { backgroundColor: previewHex },
            ]}
          />
          <Text style={[styles.hexLabel, { color: themeColors.text }]}>{previewHex}</Text>

          <View style={styles.row}>
            <Text style={[styles.chan, { color: themeColors.textMuted }]}>R</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={255}
              step={1}
              value={r}
              onValueChange={setR}
              minimumTrackTintColor="#EF4444"
              maximumTrackTintColor={themeColors.border}
              thumbTintColor={Platform.OS === 'ios' ? '#EF4444' : themeColors.accent}
            />
            <Text style={[styles.val, { color: themeColors.text }]}>{Math.round(r)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.chan, { color: themeColors.textMuted }]}>G</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={255}
              step={1}
              value={g}
              onValueChange={setG}
              minimumTrackTintColor="#22C55E"
              maximumTrackTintColor={themeColors.border}
              thumbTintColor={Platform.OS === 'ios' ? '#22C55E' : themeColors.accent}
            />
            <Text style={[styles.val, { color: themeColors.text }]}>{Math.round(g)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.chan, { color: themeColors.textMuted }]}>B</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={255}
              step={1}
              value={b}
              onValueChange={setB}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor={themeColors.border}
              thumbTintColor={Platform.OS === 'ios' ? '#3B82F6' : themeColors.accent}
            />
            <Text style={[styles.val, { color: themeColors.text }]}>{Math.round(b)}</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onDismiss}
              style={[styles.btnGhost, { borderColor: themeColors.border }]}
            >
              <Text style={[styles.btnGhostText, { color: themeColors.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onConfirm(previewHex);
                onDismiss();
              }}
              style={[styles.btnPrimary, { backgroundColor: previewHex }]}
            >
              <Text style={styles.btnPrimaryText}>Apply color</Text>
            </TouchableOpacity>
          </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: Spacing.screenPadding,
  },
  sheet: {
    borderRadius: Radii.card,
    padding: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.h3,
    fontWeight: '700',
    marginBottom: 4,
  },
  sub: {
    fontSize: FontSizes.caption,
    marginBottom: Spacing.md,
  },
  preview: {
    height: 72,
    borderRadius: Radii.input,
    marginBottom: 8,
  },
  hexLabel: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  chan: {
    width: 18,
    fontSize: FontSizes.caption,
    fontWeight: '700',
  },
  slider: { flex: 1, height: 40 },
  val: {
    width: 36,
    textAlign: 'right',
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: Spacing.md,
  },
  btnGhost: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radii.input,
    borderWidth: 1,
    alignItems: 'center',
  },
  btnGhostText: { fontSize: FontSizes.bodySmall, fontWeight: '600' },
  btnPrimary: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radii.input,
    alignItems: 'center',
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
  },
});
