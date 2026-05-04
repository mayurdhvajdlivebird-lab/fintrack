/**
 * FinTrack Pro — Data Models
 * TypeScript interfaces for all core entities.
 */

export interface Transaction {
  id: string;
  amount: number; // Always positive
  type: 'income' | 'expense';
  categoryId: string;
  note: string;
  date: string; // ISO 8601: '2025-06-15T14:30:00'
  attachments: string[]; // Relative file paths
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  createdAt: number; // Unix timestamp
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Emoji character e.g. '🍕'
  color: string; // Hex e.g. '#6C63FF'
  budgetCap: number | null; // Monthly limit, null = no limit
  isDefault: boolean;
  createdAt: number;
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
