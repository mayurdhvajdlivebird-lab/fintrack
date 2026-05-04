/**
 * FinTrack Pro — ScreenHeader Component
 * Consistent screen header with title and optional actions.
 */

import React, { ReactNode } from 'react';
import { StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../theme';
import { FontSizes, Spacing } from '../theme/typography';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      <View style={styles.textWrap}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightAction && <View>{rightAction}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.sectionHeaderTop,
    paddingBottom: Spacing.sectionHeaderBottom,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: FontSizes.h2,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: FontSizes.bodySmall,
    marginTop: 2,
  },
});
