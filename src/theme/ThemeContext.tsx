/**
 * FinTrack Pro — ThemeContext
 * Provides Dark / Light / System theme globally.
 * Reads persisted preference from AsyncStorage on mount.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeColors, DarkTheme, LightTheme } from './colors';

export type ThemeMode = 'dark' | 'light' | 'system';

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
}

const STORAGE_KEY = '@fintrack/settings';

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  isDark: true,
  colors: DarkTheme,
  setMode: () => {},
});

export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const settings = JSON.parse(raw);
          if (settings.theme && ['dark', 'light', 'system'].includes(settings.theme)) {
            setModeState(settings.theme);
          }
        }
      } catch {
        // Fallback to system
      }
      setLoaded(true);
    })();
  }, []);

  // Persist theme preference
  const setMode = useCallback(async (newMode: ThemeMode) => {
    setModeState(newMode);
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const settings = raw ? JSON.parse(raw) : {};
      settings.theme = newMode;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Silently fail
    }
  }, []);

  const isDark = useMemo(() => {
    if (mode === 'system') {
      return systemScheme === 'dark';
    }
    return mode === 'dark';
  }, [mode, systemScheme]);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    if (mode === 'system') {
      Appearance.setColorScheme(null);
    } else {
      Appearance.setColorScheme(mode);
    }
  }, [loaded, mode]);

  const colors = useMemo(() => (isDark ? DarkTheme : LightTheme), [isDark]);

  const value = useMemo(() => ({ mode, isDark, colors, setMode }), [mode, isDark, colors, setMode]);

  if (!loaded) return null; // Prevent flash of wrong theme

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
