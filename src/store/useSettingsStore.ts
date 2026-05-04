/**
 * FinTrack Pro — Settings Store (Zustand)
 * Manages app-wide settings: currency, theme, SMS, backup preferences.
 */

import { create } from 'zustand';
import { Settings } from '../models/types';
import { getStorageItem, setStorageItem, StorageKeys } from '../utils/storage';

interface SettingsStore extends Settings {
  loaded: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<Settings>) => Promise<void>;
  replaceSettings: (next: Settings) => Promise<void>;
}

const defaultSettings: Settings = {
  theme: 'system',
  currency: 'INR',
  currencySymbol: '₹',
  smsEnabled: false,
  smsSenderIds: [],
  notifyBackup: false,
  lastBackup: null,
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...defaultSettings,
  loaded: false,

  loadSettings: async () => {
    const saved = await getStorageItem<Settings>(StorageKeys.SETTINGS);
    if (saved) {
      set({ ...saved, loaded: true });
    } else {
      // First launch — persist defaults
      await setStorageItem(StorageKeys.SETTINGS, defaultSettings);
      set({ ...defaultSettings, loaded: true });
    }
  },

  updateSettings: async (partial) => {
    const current = get();
    const updated: Settings = {
      theme: partial.theme ?? current.theme,
      currency: partial.currency ?? current.currency,
      currencySymbol: partial.currencySymbol ?? current.currencySymbol,
      smsEnabled: partial.smsEnabled ?? current.smsEnabled,
      smsSenderIds: partial.smsSenderIds ?? current.smsSenderIds,
      notifyBackup: partial.notifyBackup ?? current.notifyBackup,
      lastBackup: partial.lastBackup ?? current.lastBackup,
    };
    set(updated);
    await setStorageItem(StorageKeys.SETTINGS, updated);
  },

  replaceSettings: async (next) => {
    set({ ...next, loaded: true });
    await setStorageItem(StorageKeys.SETTINGS, next);
  },
}));
