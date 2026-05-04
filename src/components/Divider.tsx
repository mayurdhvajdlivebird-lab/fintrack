/**
 * FinTrack Pro — Divider Component
 * Themed horizontal or vertical divider line.
 */

import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../theme';
import { Spacing } from '../theme/typography';

interface DividerProps {
  vertical?: boolean;
  spacing?: number;
  style?: StyleProp<ViewStyle>;
}

export const Divider: React.FC<DividerProps> = ({
  vertical = false,
  spacing = Spacing.md,
  style,
}) => {
  const { colors } = useTheme();

  const dividerStyle: ViewStyle = vertical
    ? {
        width: 1,
        height: '100%',
        backgroundColor: colors.border,
        marginHorizontal: spacing,
      }
    : {
        height: 1,
        width: '100%',
        backgroundColor: colors.border,
        marginVertical: spacing,
      };

  return <View style={[dividerStyle, style]} />;
};
