/**
 * FinTrack Pro — AsyncStorage Wrapper
 * Typed read/write helpers for all app data.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  SETTINGS: '@fintrack/settings',
  CATEGORIES: '@fintrack/categories',
  ACCOUNTS: '@fintrack/accounts',
  TRANSACTIONS: '@fintrack/transactions',
  SMS_DRAFTS: '@fintrack/sms_drafts',
  BACKUP_META: '@fintrack/backup_meta',
  ONBOARDING_DONE: '@fintrack/onboarding_done',
} as const;

/**
 * Read a JSON value from AsyncStorage.
 */
export async function getStorageItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`[Storage] Failed to read key "${key}":`, error);
    return null;
  }
}

/**
 * Write a JSON value to AsyncStorage.
 */
export async function setStorageItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[Storage] Failed to write key "${key}":`, error);
  }
}

/**
 * Remove a key from AsyncStorage.
 */
export async function removeStorageItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.warn(`[Storage] Failed to remove key "${key}":`, error);
  }
}

/**
 * Clear all FinTrack data from AsyncStorage.
 */
export async function clearAllData(): Promise<void> {
  const keys = Object.values(StorageKeys);
  try {
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.warn('[Storage] Failed to clear all data:', error);
  }
}
