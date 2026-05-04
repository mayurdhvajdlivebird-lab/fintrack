/**
 * FinTrack Pro — Build CSV from transactions with category name resolution.
 */

import { Account, Category, Transaction } from '../models/types';
import { resolveTransactionAccountId } from './transactionAccount';

/**
 * Function: escapeCsvField
 * Purpose: Escapes a cell for CSV when it contains separators or quotes.
 *
 * Code Flow:
 * 1. If the value matches delimiter, quote, or newline pattern, wrap in double quotes and double internal quotes.
 * 2. Otherwise return the original string.
 */
function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Function: buildTransactionsCsv
 * Purpose: Produces a CSV string of all transactions with human-readable category names and ISO dates.
 *
 * Code Flow:
 * 1. Build maps from category id and account id to display names.
 * 2. Define header row columns including Account.
 * 3. Map each transaction to a row string with escaped fields.
 * 4. Join rows with newlines and return.
 */
export function buildTransactionsCsv(
  transactions: Transaction[],
  categories: Category[],
  accounts: Account[],
): string {
  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const accName = new Map(accounts.map((a) => [a.id, a.name]));
  const header = ['Date', 'Type', 'Amount', 'Account', 'Category', 'Note', 'Recurring', 'CreatedAt'];
  const lines = [header.join(',')];

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  for (const t of sorted) {
    const accId = resolveTransactionAccountId(t);
    const row = [
      escapeCsvField(t.date),
      escapeCsvField(t.type),
      String(t.amount),
      escapeCsvField(accName.get(accId) ?? accId),
      escapeCsvField(catName.get(t.categoryId) ?? t.categoryId),
      escapeCsvField(t.note ?? ''),
      escapeCsvField(t.recurring),
      escapeCsvField(new Date(t.createdAt).toISOString()),
    ];
    lines.push(row.join(','));
  }

  return lines.join('\n');
}
