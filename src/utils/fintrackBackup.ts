/**
 * FinTrack Pro — Backup JSON format, parsing, and applying restore to stores.
 */

import { Account, Category, Settings, Transaction } from '../models/types';
import { useSettingsStore } from '../store/useSettingsStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { useAccountStore } from '../store/useAccountStore';
import { defaultAccounts } from '../constants/defaultAccounts';
import { resolveTransactionAccountId } from './transactionAccount';

/** Default filename when exporting a FinTrack backup (JSON). */
export const BACKUP_FILE_NAME = 'fintrack-backup-v2.json';
/** Current export format (includes accounts). Legacy v1 files remain importable. */
export const BACKUP_FORMAT_VERSION = 2 as const;
export const BACKUP_FORMAT_VERSION_LEGACY = 1 as const;

export interface FinTrackBackupPayload {
  formatVersion: typeof BACKUP_FORMAT_VERSION | typeof BACKUP_FORMAT_VERSION_LEGACY;
  exportedAt: string;
  settings: Settings;
  categories: Category[];
  /** Present on v2 exports; omitted on v1 legacy files (restored with defaults). */
  accounts?: Account[];
  transactions: Transaction[];
}

/**
 * Function: buildFinTrackBackupPayload
 * Purpose: Assembles the canonical backup object from current domain entities.
 *
 * Code Flow:
 * 1. Read settings, categories, accounts, and transactions from Zustand store getters.
 * 2. Stamp exportedAt as ISO time and set formatVersion to `BACKUP_FORMAT_VERSION`.
 * 3. Return the composed FinTrackBackupPayload object including `accounts`.
 */
export function buildFinTrackBackupPayload(): FinTrackBackupPayload {
  const s = useSettingsStore.getState();
  const categories = useCategoryStore.getState().categories;
  const accounts = useAccountStore.getState().accounts;
  const transactions = useTransactionStore.getState().transactions;

  const settings: Settings = {
    theme: s.theme,
    currency: s.currency,
    currencySymbol: s.currencySymbol,
    smsEnabled: s.smsEnabled,
    smsSenderIds: s.smsSenderIds,
    notifyBackup: s.notifyBackup,
    lastBackup: s.lastBackup,
  };

  return {
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    settings,
    categories,
    accounts,
    transactions,
  };
}

/**
 * Function: isSettingsShape
 * Purpose: Validates that an unknown value has the required Settings keys.
 *
 * Code Flow:
 * 1. Reject non-objects.
 * 2. Check each required string/boolean/array field type loosely.
 * 3. Return true only if all checks pass.
 */
function isSettingsShape(v: unknown): v is Settings {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.theme === 'string' &&
    typeof o.currency === 'string' &&
    typeof o.currencySymbol === 'string' &&
    typeof o.smsEnabled === 'boolean' &&
    Array.isArray(o.smsSenderIds) &&
    typeof o.notifyBackup === 'boolean' &&
    (o.lastBackup === null || typeof o.lastBackup === 'number')
  );
}

/**
 * Function: isCategoryArray
 * Purpose: Validates backup categories array element shapes minimally.
 *
 * Code Flow:
 * 1. Return false if value is not a non-empty array (empty allowed for edge backups).
 * 2. Verify each item has id, name, icon, color, isDefault, createdAt.
 * 3. Return true if every item passes.
 */
function isCategoryArray(v: unknown): v is Category[] {
  if (!Array.isArray(v)) return false;
  return v.every(
    (c) =>
      c &&
      typeof c === 'object' &&
      typeof (c as Category).id === 'string' &&
      typeof (c as Category).name === 'string' &&
      typeof (c as Category).icon === 'string' &&
      ((c as Category).iconImageUri === undefined ||
        (c as Category).iconImageUri === null ||
        typeof (c as Category).iconImageUri === 'string') &&
      typeof (c as Category).color === 'string' &&
      typeof (c as Category).isDefault === 'boolean' &&
      typeof (c as Category).createdAt === 'number',
  );
}

/**
 * Function: isAccountArray
 * Purpose: Validates backup accounts array minimally for v2 restore.
 *
 * Code Flow:
 * 1. Return false if not an array.
 * 2. For each item verify id, name, icon, color, booleans, createdAt.
 * 3. Return aggregate boolean.
 */
function isAccountArray(v: unknown): v is Account[] {
  if (!Array.isArray(v)) return false;
  return v.every(
    (a) =>
      a &&
      typeof a === 'object' &&
      typeof (a as Account).id === 'string' &&
      typeof (a as Account).name === 'string' &&
      typeof (a as Account).icon === 'string' &&
      typeof (a as Account).color === 'string' &&
      typeof (a as Account).isActive === 'boolean' &&
      typeof (a as Account).isDefault === 'boolean' &&
      typeof (a as Account).createdAt === 'number',
  );
}

/**
 * Function: isTransactionArray
 * Purpose: Validates backup transactions array minimally for safe restore.
 *
 * Code Flow:
 * 1. Return false if not an array.
 * 2. For each item verify core fields and recurring enum; `accountId` optional string.
 * 3. Return aggregate boolean.
 */
function isTransactionArray(v: unknown): v is Transaction[] {
  if (!Array.isArray(v)) return false;
  const rec = new Set(['none', 'daily', 'weekly', 'monthly']);
  return v.every(
    (t) =>
      t &&
      typeof t === 'object' &&
      typeof (t as Transaction).id === 'string' &&
      typeof (t as Transaction).amount === 'number' &&
      ((t as Transaction).type === 'income' || (t as Transaction).type === 'expense') &&
      typeof (t as Transaction).categoryId === 'string' &&
      ((t as Transaction).accountId === undefined ||
        typeof (t as Transaction).accountId === 'string') &&
      typeof (t as Transaction).note === 'string' &&
      typeof (t as Transaction).date === 'string' &&
      Array.isArray((t as Transaction).attachments) &&
      rec.has((t as Transaction).recurring) &&
      typeof (t as Transaction).createdAt === 'number' &&
      typeof (t as Transaction).updatedAt === 'number',
  );
}

/**
 * Function: parseFinTrackBackupJson
 * Purpose: Parses and validates a backup JSON string into a typed payload or null.
 *
 * Code Flow:
 * 1. JSON.parse inside try/catch; on failure return null.
 * 2. Branch on `formatVersion` 1 vs 2; validate settings, categories, transactions; for v2 validate accounts.
 * 3. For v1 backups without accounts, attach a deep copy of `defaultAccounts`.
 * 4. Return FinTrackBackupPayload or null.
 */
export function parseFinTrackBackupJson(raw: string): FinTrackBackupPayload | null {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== 'object') return null;
    const o = data as Record<string, unknown>;
    const fv = o.formatVersion;
    if (fv !== BACKUP_FORMAT_VERSION && fv !== BACKUP_FORMAT_VERSION_LEGACY) return null;
    if (typeof o.exportedAt !== 'string') return null;
    if (!isSettingsShape(o.settings)) return null;
    if (!isCategoryArray(o.categories)) return null;
    if (!isTransactionArray(o.transactions)) return null;

    let accounts: Account[] | undefined;
    if (fv === BACKUP_FORMAT_VERSION) {
      if (!isAccountArray(o.accounts)) return null;
      accounts = o.accounts;
    } else {
      accounts = JSON.parse(JSON.stringify(defaultAccounts)) as Account[];
    }

    return {
      formatVersion: fv as typeof BACKUP_FORMAT_VERSION | typeof BACKUP_FORMAT_VERSION_LEGACY,
      exportedAt: o.exportedAt,
      settings: o.settings,
      categories: o.categories,
      accounts,
      transactions: o.transactions,
    };
  } catch {
    return null;
  }
}

/**
 * Function: applyFinTrackBackupPayload
 * Purpose: Writes validated backup data into AsyncStorage-backed stores atomically per store.
 *
 * Code Flow:
 * 1. Normalize transactions so each row has explicit `accountId` via `resolveTransactionAccountId`.
 * 2. Call replaceSettings, replaceAllCategories, replaceAllAccounts, replaceAllTransactions in order.
 * 3. Await each store persist operation.
 */
export async function applyFinTrackBackupPayload(payload: FinTrackBackupPayload): Promise<void> {
  const accounts = payload.accounts?.length ? payload.accounts : JSON.parse(JSON.stringify(defaultAccounts)) as Account[];
  const normalizedTx = payload.transactions.map((t) => ({
    ...t,
    accountId: resolveTransactionAccountId(t),
  }));
  await useSettingsStore.getState().replaceSettings(payload.settings);
  await useCategoryStore.getState().replaceAllCategories(payload.categories);
  await useAccountStore.getState().replaceAllAccounts(accounts);
  await useTransactionStore.getState().replaceAllTransactions(normalizedTx);
}
