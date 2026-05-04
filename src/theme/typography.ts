/**
 * FinTrack Pro — Typography tokens
 * Font families, sizes, and weights for the design system.
 */

export const Fonts = {
  sora: 'Sora',
  soraLight: 'Sora-Light',
  soraMedium: 'Sora-Medium',
  soraSemiBold: 'Sora-SemiBold',
  soraBold: 'Sora-Bold',
  mono: 'JetBrainsMono',
  monoMedium: 'JetBrainsMono-Medium',
  monoBold: 'JetBrainsMono-Bold',
  // Fallback (system font) — used before custom fonts are loaded
  system: 'System',
} as const;

export const FontSizes = {
  hero: 36,
  h1: 28,
  h2: 24,
  h3: 20,
  body: 16,
  bodySmall: 14,
  caption: 12,
  label: 11,
} as const;

export const FontWeights = {
  light: '300' as const,
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  screenPadding: 16,
  cardPaddingV: 16,
  cardPaddingH: 14,
  cardGap: 8,
  sectionHeaderTop: 14,
  sectionHeaderBottom: 10,
} as const;

export const Radii = {
  card: 16,
  input: 12,
  chip: 10,
  small: 8,
  full: 9999,
} as const;
