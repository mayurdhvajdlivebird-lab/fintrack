/**
 * FinTrack Pro — Write FinTrack backup JSON to cache and open the system share sheet.
 */

import * as Sharing from 'expo-sharing';
import { cacheDirectory, writeAsStringAsync } from 'expo-file-system/legacy';

/**
 * Function: shareBackupJsonFile
 * Purpose: Saves UTF-8 JSON to a temp file and presents the OS share sheet so the user can store the backup in Files, cloud, or email.
 *
 * Code Flow:
 * 1. Return false if cacheDirectory is unavailable.
 * 2. Write json string to cacheDirectory + filename via writeAsStringAsync.
 * 3. If Sharing.isAvailableAsync is false, return false.
 * 4. Call shareAsync with JSON MIME/UTI and return true.
 */
export async function shareBackupJsonFile(filename: string, json: string): Promise<boolean> {
  if (!cacheDirectory) return false;
  const uri = `${cacheDirectory}${filename}`;
  await writeAsStringAsync(uri, json, { encoding: 'utf8' });
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) return false;
  await Sharing.shareAsync(uri, {
    mimeType: 'application/json',
    UTI: 'public.json',
    dialogTitle: 'Export FinTrack backup',
  });
  return true;
}
