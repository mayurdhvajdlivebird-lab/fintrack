/**
 * FinTrack Pro — Default Accounts
 * Pre-loaded accounts for first launch (single “Main” wallet).
 */

import { Account } from '../models/types';

const now = Date.now();

/** Stable id for legacy transactions without `accountId` and for the primary wallet. */
export const DEFAULT_ACCOUNT_ID = 'acc_main';

export const defaultAccounts: Account[] = [
  {
    id: DEFAULT_ACCOUNT_ID,
    name: 'Main',
    icon: '💳',
    color: '#6C63FF',
    isActive: true,
    isDefault: true,
    createdAt: now,
  },
];
