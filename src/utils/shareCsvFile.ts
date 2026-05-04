/**
 * FinTrack Pro — Write CSV to cache and open the system share sheet.
 */

import * as Sharing from 'expo-sharing';
import { cacheDirectory, writeAsStringAsync } from 'expo-file-system/legacy';

/**
 * Function: shareCsvFile
 * Purpose: Persists CSV text to a temporary file and opens the native share dialog (Drive, Mail, Files, etc.).
 *
 * Code Flow:
 * 1. Verify cacheDirectory is available; if not, return false.
 * 2. Build a file URI under cache with the given filename.
 * 3. Call writeAsStringAsync to persist UTF-8 CSV content.
 * 4. If Sharing.isAvailableAsync is false, return false.
 * 5. Call Sharing.shareAsync with CSV mime/UTI hints and return true on success path.
 */
export async function shareCsvFile(filename: string, csv: string): Promise<boolean> {
  if (!cacheDirectory) return false;
  const uri = `${cacheDirectory}${filename}`;
  await writeAsStringAsync(uri, csv, { encoding: 'utf8' });
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) return false;
  await Sharing.shareAsync(uri, {
    mimeType: 'text/csv',
    UTI: 'public.comma-separated-values-text',
    dialogTitle: 'Export transactions',
  });
  return true;
}
