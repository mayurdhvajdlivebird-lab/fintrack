/**
 * FinTrack Pro — Data Models
 * TypeScript interfaces for all core entities.
 */

export interface Transaction {
  id: string;
  amount: number; // Always positive
  type: 'income' | 'expense';
  categoryId: string;
  accountId?: string;
  note: string;
  date: string; // ISO 8601: '2025-06-15T14:30:00'
  attachments: string[]; // Relative file paths
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  createdAt: number; // Unix timestamp
  updatedAt: number;
}

/** Wallet / bank-style bucket; inactive accounts are hidden from the main dashboard but remain in data and settings. */
export interface Account {
  id: string;
  name: string;
  icon: string;
  color: string;
  /** When false, this account’s transactions are excluded from dashboard totals and the main home transaction list. */
  isActive: boolean;
  isDefault: boolean;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Emoji character e.g. '🍕'
  /** Local file URI (e.g. documentDirectory) for a photo icon; when set, UI prefers this over `icon`. */
  iconImageUri?: string | null;
  color: string; // Hex e.g. '#6C63FF'
  budgetCap: number | null; // Monthly limit, null = no limit
  isDefault: boolean;
  createdAt: number;
  /** When set, category appears only for matching transaction type in the add sheet; omit or 'all' for both. */
  appliesTo?: 'income' | 'expense' | 'all';
}

export interface Settings {
  theme: 'dark' | 'light' | 'system';
  currency: string; // e.g. 'INR', 'USD'
  currencySymbol: string; // e.g. '₹', '$'
  smsEnabled: boolean; // Android only
  smsSenderIds: string[]; // Custom bank sender IDs
  notifyBackup: boolean;
  lastBackup: number | null;
}

export interface BackupMeta {
  lastBackupDate: number | null;
  backupCount: number;
}

export interface SmsDraft {
  id: string;
  rawMessage: string;
  parsedAmount: number;
  parsedType: 'income' | 'expense';
  parsedDescription: string;
  suggestedCategoryId: string | null;
  senderAddress: string;
  messageDate: string;
  status: 'pending' | 'confirmed' | 'dismissed';
}
