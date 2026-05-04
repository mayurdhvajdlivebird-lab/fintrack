/**
 * FinTrack Pro — Resolve transaction → account id
 * Centralizes legacy rows that omit `accountId`.
 */

import { Transaction } from '../models/types';
import { DEFAULT_ACCOUNT_ID } from '../constants/defaultAccounts';

/**
 * Function: resolveTransactionAccountId
 * Purpose: Returns the account id for a transaction, defaulting to the primary wallet for legacy data.
 *
 * Code Flow:
 * 1. If `transaction.accountId` is a non-empty string, return it.
 * 2. Otherwise return `DEFAULT_ACCOUNT_ID` from default accounts.
 */
export function resolveTransactionAccountId(transaction: Pick<Transaction, 'accountId'>): string {
  const id = transaction.accountId;
  return typeof id === 'string' && id.length > 0 ? id : DEFAULT_ACCOUNT_ID;
}
