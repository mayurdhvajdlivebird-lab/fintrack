/**
 * FinTrack Pro — Category icon: custom image or fallback emoji.
 */

import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle, ImageStyle, TextStyle } from 'react-native';

export interface CategoryIconProps {
  icon: string;
  iconImageUri?: string | null;
  size?: number;
  containerStyle?: ViewStyle;
  emojiStyle?: TextStyle;
  imageStyle?: ImageStyle;
}

/**
 * Function: CategoryIcon
 * Purpose: Renders a category visual: local image when `iconImageUri` is set, otherwise emoji text.
 *
 * Code Flow:
 * 1. Compute inner dimensions from the `size` prop with defaults.
 * 2. If `iconImageUri` is truthy, render Image with cover resize inside an optional wrapper.
 * 3. Otherwise render a Text node showing the emoji `icon`.
 * 4. Return the composed view for use inside tinted bubbles or chips.
 */
export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon,
  iconImageUri,
  size = 22,
  containerStyle,
  emojiStyle,
  imageStyle,
}) => {
  const dim = size;
  const radius = Math.max(6, dim * 0.27);

  if (iconImageUri) {
    return (
      <View style={[styles.wrap, { width: dim, height: dim, borderRadius: radius }, containerStyle]}>
        <Image
          source={{ uri: iconImageUri }}
          style={[
            styles.img,
            { width: dim, height: dim, borderRadius: radius },
            imageStyle,
          ]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      </View>
    );
  }

  return (
    <Text style={[styles.emoji, { fontSize: dim }, emojiStyle]} accessibilityLabel={icon}>
      {icon}
    </Text>
  );
};

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden' },
  img: { backgroundColor: 'transparent' },
  emoji: { textAlign: 'center' },
});
