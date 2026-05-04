/**
 * FinTrack Pro — Theme Color Tokens
 * Dark / Light mode color palettes inspired by Axio design language.
 */

export interface ThemeColors {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentLight: string;
  teal: string;
  red: string;
  green: string;
  amber: string;
  white: string;
  black: string;
  tabBarBg: string;
  tabBarBorder: string;
  shimmer: string;
  overlay: string;
  inputBg: string;
  shadow: string;
  cardGradientStart: string;
  cardGradientEnd: string;
}

export const DarkTheme: ThemeColors = {
  bg: '#0D0F14',
  surface: '#181C27',
  surface2: '#1A1E2A',
  border: 'rgba(255,255,255,0.07)',
  text: '#F0F2F8',
  textMuted: '#8B90A8',
  accent: '#6C63FF',
  accentLight: 'rgba(108,99,255,0.15)',
  teal: '#00D4B8',
  red: '#FF5C7A',
  green: '#00D48A',
  amber: '#FFB347',
  white: '#FFFFFF',
  black: '#000000',
  tabBarBg: '#12141C',
  tabBarBorder: 'rgba(255,255,255,0.05)',
  shimmer: 'rgba(255,255,255,0.03)',
  overlay: 'rgba(0,0,0,0.6)',
  inputBg: '#1A1E2A',
  shadow: 'rgba(0,0,0,0.4)',
  cardGradientStart: '#1E2235',
  cardGradientEnd: '#181C27',
};

export const LightTheme: ThemeColors = {
  bg: '#F4F5FB',
  surface: '#FFFFFF',
  surface2: '#ECEEF7',
  border: 'rgba(0,0,0,0.07)',
  text: '#1A1D2E',
  textMuted: '#5A5F7A',
  accent: '#5A51E8',
  accentLight: 'rgba(90,81,232,0.10)',
  teal: '#00B89F',
  red: '#E8405A',
  green: '#00B874',
  amber: '#E8980A',
  white: '#FFFFFF',
  black: '#000000',
  tabBarBg: '#FFFFFF',
  tabBarBorder: 'rgba(0,0,0,0.06)',
  shimmer: 'rgba(0,0,0,0.02)',
  overlay: 'rgba(0,0,0,0.4)',
  inputBg: '#ECEEF7',
  shadow: 'rgba(0,0,0,0.08)',
  cardGradientStart: '#FFFFFF',
  cardGradientEnd: '#F8F9FE',
};
