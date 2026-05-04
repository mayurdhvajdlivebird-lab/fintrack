/**
 * FinTrack Pro — Main Application Entry
 * Wraps the app with ThemeProvider, loads stores, and renders navigation.
 */

import React, { useEffect, useState } from 'react';
import { StatusBar, View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useSettingsStore } from './src/store/useSettingsStore';
import { useCategoryStore } from './src/store/useCategoryStore';
import { useAccountStore } from './src/store/useAccountStore';
import { useTransactionStore } from './src/store/useTransactionStore';

const AppContent: React.FC = () => {
  const { isDark, colors } = useTheme();
  const [ready, setReady] = useState(false);

  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadCategories = useCategoryStore((s) => s.loadCategories);
  const loadAccounts = useAccountStore((s) => s.loadAccounts);
  const loadTransactions = useTransactionStore((s) => s.loadTransactions);

  useEffect(() => {
    (async () => {
      await Promise.all([loadSettings(), loadCategories(), loadAccounts(), loadTransactions()]);
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
        translucent={false}
      />
      <AppNavigator />
    </>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
