/**
 * FinTrack Pro — Button Component
 * Primary, secondary, and outline button variants with press animation.
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Radii, Spacing } from '../theme/typography';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  size = 'md',
}) => {
  const { colors } = useTheme();

  const sizeStyles: Record<string, { paddingV: number; paddingH: number; fontSize: number }> = {
    sm: { paddingV: 8, paddingH: 14, fontSize: FontSizes.caption },
    md: { paddingV: 12, paddingH: 20, fontSize: FontSizes.bodySmall },
    lg: { paddingV: 16, paddingH: 28, fontSize: FontSizes.body },
  };

  const s = sizeStyles[size];

  const containerStyles: Record<ButtonVariant, ViewStyle> = {
    primary: {
      backgroundColor: colors.accent,
    },
    secondary: {
      backgroundColor: colors.accentLight,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: colors.accent,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    danger: {
      backgroundColor: colors.red,
    },
  };

  const textStyles: Record<ButtonVariant, TextStyle> = {
    primary: { color: '#FFFFFF' },
    secondary: { color: colors.accent },
    outline: { color: colors.accent },
    ghost: { color: colors.accent },
    danger: { color: '#FFFFFF' },
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.base,
        containerStyles[variant],
        {
          paddingVertical: s.paddingV,
          paddingHorizontal: s.paddingH,
          opacity: disabled ? 0.4 : 1,
        },
        fullWidth && { width: '100%' },
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'danger' ? '#FFF' : colors.accent}
        />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          <Text
            style={[
              styles.text,
              textStyles[variant],
              { fontSize: s.fontSize },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.input,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    marginRight: 8,
  },
  text: {
    fontWeight: '600',
  },
});
