/**
 * FinTrack Pro — Account Store (Zustand)
 * Manages accounts with AsyncStorage persistence.
 */

import { create } from 'zustand';
import { Account } from '../models/types';
import { getStorageItem, setStorageItem, StorageKeys } from '../utils/storage';
import { defaultAccounts } from '../constants/defaultAccounts';

interface AccountStore {
  accounts: Account[];
  loaded: boolean;
  loadAccounts: () => Promise<void>;
  addAccount: (account: Account) => Promise<void>;
  updateAccount: (id: string, updates: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  getAccountById: (id: string) => Account | undefined;
  replaceAllAccounts: (accounts: Account[]) => Promise<void>;
}

export const useAccountStore = create<AccountStore>((set, get) => ({
  accounts: [],
  loaded: false,

  /**
   * Function: loadAccounts
   * Purpose: Hydrates accounts from storage or seeds defaults on first launch.
   *
   * Code Flow:
   * 1. Read `StorageKeys.ACCOUNTS` via `getStorageItem`.
   * 2. If a non-empty array exists, set `accounts` and `loaded`.
   * 3. Else persist `defaultAccounts` with `setStorageItem` and set state to those defaults.
   */
  loadAccounts: async () => {
    const saved = await getStorageItem<Account[]>(StorageKeys.ACCOUNTS);
    if (saved && saved.length > 0) {
      set({ accounts: saved, loaded: true });
    } else {
      await setStorageItem(StorageKeys.ACCOUNTS, defaultAccounts);
      set({ accounts: defaultAccounts, loaded: true });
    }
  },

  /**
   * Function: addAccount
   * Purpose: Appends a new account and persists the full list.
   *
   * Code Flow:
   * 1. Build `updated` as current accounts plus the new account.
   * 2. Update Zustand state then `setStorageItem` with the same array.
   */
  addAccount: async (account) => {
    const updated = [...get().accounts, account];
    set({ accounts: updated });
    await setStorageItem(StorageKeys.ACCOUNTS, updated);
  },

  /**
   * Function: updateAccount
   * Purpose: Merges partial fields into one account by id and saves.
   *
   * Code Flow:
   * 1. Map accounts replacing the matching id with a spread merge.
   * 2. Set state and persist via `setStorageItem`.
   */
  updateAccount: async (id, updates) => {
    const updated = get().accounts.map((a) => (a.id === id ? { ...a, ...updates } : a));
    set({ accounts: updated });
    await setStorageItem(StorageKeys.ACCOUNTS, updated);
  },

  /**
   * Function: deleteAccount
   * Purpose: Removes a non-default account from storage (callers must reassign transactions first).
   *
   * Code Flow:
   * 1. If the account is missing or `isDefault`, return without changes.
   * 2. Filter it out, update state, and persist with `setStorageItem`.
   */
  deleteAccount: async (id) => {
    const acc = get().accounts.find((a) => a.id === id);
    if (!acc || acc.isDefault) return;
    const updated = get().accounts.filter((a) => a.id !== id);
    set({ accounts: updated });
    await setStorageItem(StorageKeys.ACCOUNTS, updated);
  },

  getAccountById: (id) => get().accounts.find((a) => a.id === id),

  /**
   * Function: replaceAllAccounts
   * Purpose: Bulk replaces accounts (used by backup restore).
   *
   * Code Flow:
   * 1. Set `accounts` and `loaded` in Zustand.
   * 2. Persist the provided array to `StorageKeys.ACCOUNTS`.
   */
  replaceAllAccounts: async (accounts) => {
    set({ accounts, loaded: true });
    await setStorageItem(StorageKeys.ACCOUNTS, accounts);
  },
}));
