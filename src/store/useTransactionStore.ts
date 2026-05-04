/**
 * FinTrack Pro — Transaction Store (Zustand)
 * Manages transactions with AsyncStorage persistence.
 */

import { create } from 'zustand';
import { Transaction } from '../models/types';
import { getStorageItem, setStorageItem, StorageKeys } from '../utils/storage';
import { resolveTransactionAccountId } from '../utils/transactionAccount';

interface TransactionStore {
  transactions: Transaction[];
  loaded: boolean;
  loadTransactions: () => Promise<void>;
  addTransaction: (transaction: Transaction) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  getTransactionById: (id: string) => Transaction | undefined;
  bulkDelete: (ids: string[]) => Promise<void>;
  replaceAllTransactions: (transactions: Transaction[]) => Promise<void>;
  /**
   * Sets `accountId` to `toAccountId` for every transaction currently resolved to `fromAccountId`.
   */
  reassignTransactionsAccount: (fromAccountId: string, toAccountId: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionStore>((set, get) => ({
  transactions: [],
  loaded: false,

  loadTransactions: async () => {
    const saved = await getStorageItem<Transaction[]>(StorageKeys.TRANSACTIONS);
    set({ transactions: saved ?? [], loaded: true });
  },

  addTransaction: async (transaction) => {
    const updated = [transaction, ...get().transactions];
    set({ transactions: updated });
    await setStorageItem(StorageKeys.TRANSACTIONS, updated);
  },

  updateTransaction: async (id, updates) => {
    const now = Date.now();
    const updated = get().transactions.map((t) =>
      t.id === id ? { ...t, ...updates, updatedAt: now } : t,
    );
    set({ transactions: updated });
    await setStorageItem(StorageKeys.TRANSACTIONS, updated);
  },

  deleteTransaction: async (id) => {
    const updated = get().transactions.filter((t) => t.id !== id);
    set({ transactions: updated });
    await setStorageItem(StorageKeys.TRANSACTIONS, updated);
  },

  getTransactionById: (id) => {
    return get().transactions.find((t) => t.id === id);
  },

  bulkDelete: async (ids) => {
    const idSet = new Set(ids);
    const updated = get().transactions.filter((t) => !idSet.has(t.id));
    set({ transactions: updated });
    await setStorageItem(StorageKeys.TRANSACTIONS, updated);
  },

  replaceAllTransactions: async (transactions) => {
    set({ transactions, loaded: true });
    await setStorageItem(StorageKeys.TRANSACTIONS, transactions);
  },

  /**
   * Function: reassignTransactionsAccount
   * Purpose: Moves all transactions from one account id to another and persists.
   *
   * Code Flow:
   * 1. Map each transaction; when `resolveTransactionAccountId` equals `fromAccountId`, set `accountId` to `toAccountId` and bump `updatedAt`.
   * 2. Replace state and call `setStorageItem` for the full list.
   */
  reassignTransactionsAccount: async (fromAccountId, toAccountId) => {
    const now = Date.now();
    const updated = get().transactions.map((t) =>
      resolveTransactionAccountId(t) === fromAccountId
        ? { ...t, accountId: toAccountId, updatedAt: now }
        : t,
    );
    set({ transactions: updated });
    await setStorageItem(StorageKeys.TRANSACTIONS, updated);
  },
}));
