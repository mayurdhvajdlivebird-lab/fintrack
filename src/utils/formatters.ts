/**
 * FinTrack Pro — Formatters
 * Currency and date formatting utilities.
 */

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

/**
 * Format currency amount with symbol.
 */
export const formatCurrency = (
  amount: number,
  symbol: string = '₹',
  locale: string = 'en-IN',
): string => {
  const formatted = Math.abs(amount).toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
};

/**
 * Format date as "Jun 15, 2025"
 */
export const formatDate = (date: string | Date): string => {
  return dayjs(date).format('MMM D, YYYY');
};

/**
 * Format date as "Jun 15"
 */
export const formatDateShort = (date: string | Date): string => {
  return dayjs(date).format('MMM D');
};

/**
 * Format time as "2:30 PM"
 */
export const formatTime = (date: string | Date): string => {
  return dayjs(date).format('h:mm A');
};

/**
 * Format date with time: "Jun 15, 2025 · 2:30 PM"
 */
export const formatDateTime = (date: string | Date): string => {
  return `${formatDate(date)} · ${formatTime(date)}`;
};

/**
 * Relative time: "2 hours ago", "3 days ago", etc.
 */
export const formatRelativeTime = (date: string | Date): string => {
  return dayjs(date).fromNow();
};

/**
 * Generate a unique ID (UUID v4-like).
 */
export const generateId = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};
