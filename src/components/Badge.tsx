/**
 * FinTrack Pro — Badge Component
 * Small colored badges for category labels, status indicators, etc.
 */

import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Radii } from '../theme/typography';

interface BadgeProps {
  label: string;
  color?: string;
  textColor?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  color,
  textColor,
  size = 'sm',
}) => {
  const { colors } = useTheme();

  const bgColor = color ?? colors.accentLight;
  const txtColor = textColor ?? colors.accent;
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bgColor,
          paddingVertical: isSmall ? 3 : 5,
          paddingHorizontal: isSmall ? 8 : 12,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: txtColor,
            fontSize: isSmall ? FontSizes.label : FontSizes.caption,
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radii.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});
