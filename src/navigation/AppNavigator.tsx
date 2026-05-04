/**
 * FinTrack Pro — App Navigation
 * Bottom tab navigator with 5 tabs + stack navigator for modals.
 * The center "+" FAB opens the AddTransactionSheet.
 */

import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme as NavDarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme';
import { FontSizes, Radii } from '../theme/typography';
import {
  HomeScreen,
  TransactionsScreen,
  AnalyticsScreen,
  CategoriesScreen,
  AccountsScreen,
  SettingsScreen,
  BackupRestoreScreen,
} from '../screens';
import { AddTransactionSheet } from '../components/AddTransactionSheet';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Tab icon component using emoji
const TabIcon: React.FC<{ emoji: string; focused: boolean; color: string }> = ({
  emoji,
  focused,
  color,
}) => (
  <View style={[tabIconStyles.wrap, focused && { transform: [{ scale: 1.1 }] }]}>
    <Text style={[tabIconStyles.emoji, { opacity: focused ? 1 : 0.6 }]}>
      {emoji}
    </Text>
  </View>
);

const tabIconStyles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
  },
  emoji: {
    fontSize: 22,
  },
});

// Floating Add button for center tab
const AddTabButton: React.FC<{ onPress?: () => void }> = ({ onPress }) => {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        addBtnStyles.container,
        {
          backgroundColor: colors.accent,
          shadowColor: colors.accent,
        },
      ]}
    >
      <Text style={addBtnStyles.plus}>+</Text>
    </TouchableOpacity>
  );
};

const addBtnStyles = StyleSheet.create({
  container: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  plus: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '400',
    marginTop: -2,
  },
});

// Placeholder for Add Transaction (center FAB)
const AddPlaceholder = () => <View />;

const TabNavigator: React.FC<{ onAddPress: () => void }> = ({ onAddPress }) => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: -2,
        },
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          elevation: 0,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon emoji="🏠" focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon emoji="📋" focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Add"
        component={AddPlaceholder}
        options={{
          tabBarButton: (props) => (
            <AddTabButton onPress={onAddPress} />
          ),
          tabBarLabel: () => null,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            onAddPress();
          },
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon emoji="📊" focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon emoji="⚙️" focused={focused} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [showAddSheet, setShowAddSheet] = useState(false);

  const navTheme = {
    ...(isDark ? NavDarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? NavDarkTheme.colors : DefaultTheme.colors),
      background: colors.bg,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  };

  return (
    <>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs">
            {() => <TabNavigator onAddPress={() => setShowAddSheet(true)} />}
          </Stack.Screen>
          <Stack.Screen name="BackupRestore" component={BackupRestoreScreen} />
          <Stack.Screen name="ManageCategories" component={CategoriesScreen} />
          <Stack.Screen name="ManageAccounts" component={AccountsScreen} />
        </Stack.Navigator>
      </NavigationContainer>

      {/* Add Transaction Bottom Sheet */}
      <AddTransactionSheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
      />
    </>
  );
};
