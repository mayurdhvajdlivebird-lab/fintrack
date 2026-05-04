/**
 * Helpers for grouping and labeling transaction dates in the local calendar.
 */

import dayjs from 'dayjs';
import isToday from 'dayjs/plugin/isToday';
import isYesterday from 'dayjs/plugin/isYesterday';

dayjs.extend(isToday);
dayjs.extend(isYesterday);

/**
 * Function: getTransactionLocalDayKey
 * Purpose: Produces a stable local-calendar day string for grouping transactions.
 *
 * Code Flow:
 * 1. Parse the ISO date string with dayjs.
 * 2. If invalid, return a sentinel key so callers can still render safely.
 * 3. Otherwise format as YYYY-MM-DD in local time for use as a Map key and sort key.
 *
 * @param isoDate - Transaction `date` field (ISO string).
 * @returns Local calendar day key, e.g. "2026-05-04".
 */
export function getTransactionLocalDayKey(isoDate: string): string {
  const d = dayjs(isoDate);
  if (!d.isValid()) return 'invalid';
  return d.format('YYYY-MM-DD');
}

/**
 * Function: getTransactionGroupSectionTitle
 * Purpose: Human-readable section header for a calendar day (Today / Yesterday / full date).
 *
 * Code Flow:
 * 1. Parse the day key with dayjs in strict YYYY-MM-DD form.
 * 2. If invalid, return a fallback label.
 * 3. If the day is today, return "Today".
 * 4. If the day is yesterday, return "Yesterday".
 * 5. Otherwise format weekday + short date for the list header.
 *
 * @param dayKey - Value from getTransactionLocalDayKey.
 * @returns Title shown above a date group in the transactions list.
 */
export function getTransactionGroupSectionTitle(dayKey: string): string {
  const d = dayjs(dayKey, 'YYYY-MM-DD', true);
  if (!d.isValid()) return 'Unknown date';
  if (d.isToday()) return 'Today';
  if (d.isYesterday()) return 'Yesterday';
  return d.format('ddd, D MMM YYYY');
}

/**
 * Function: formatTransactionTimeLabel
 * Purpose: Short local time label for a single transaction row.
 *
 * Code Flow:
 * 1. Parse ISO with dayjs; return placeholder if invalid.
 * 2. Format using 12-hour clock with minutes (en-IN style via dayjs format tokens).
 *
 * @param isoDate - Transaction `date` field (ISO string).
 * @returns e.g. "3:45 pm"
 */
export function formatTransactionTimeLabel(isoDate: string): string {
  const d = dayjs(isoDate);
  if (!d.isValid()) return '—';
  return d.format('h:mm a');
}

/**
 * Function: mergeCalendarDateInto
 * Purpose: Keep an instant’s clock time but replace its calendar day with another Date’s Y/M/D.
 *
 * Code Flow:
 * 1. Clone base into a new Date.
 * 2. Apply picked’s fullYear, month, and date via setFullYear.
 * 3. Return the merged Date.
 */
export function mergeCalendarDateInto(base: Date, picked: Date): Date {
  const next = new Date(base);
  next.setFullYear(
    picked.getFullYear(),
    picked.getMonth(),
    picked.getDate(),
  );
  return next;
}

/**
 * Function: mergeClockTimeInto
 * Purpose: Keep an instant’s calendar day but replace hours/minutes (seconds/ms zeroed).
 *
 * Code Flow:
 * 1. Clone base into a new Date.
 * 2. Apply picked’s hours and minutes via setHours (seconds and ms set to 0).
 * 3. Return the merged Date.
 */
export function mergeClockTimeInto(base: Date, picked: Date): Date {
  const next = new Date(base);
  next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return next;
}
