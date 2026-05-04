/**
 * FinTrack Pro — Pick a JSON backup file from the device and return its raw text.
 */

import * as DocumentPicker from 'expo-document-picker';
import { readAsStringAsync } from 'expo-file-system/legacy';

/**
 * Function: pickAndReadBackupJsonFile
 * Purpose: Opens the system document picker filtered to JSON and reads the selected file as a UTF-8 string.
 *
 * Code Flow:
 * 1. Call DocumentPicker.getDocumentAsync with application/json and copyToCacheDirectory true.
 * 2. If result.canceled or assets empty, return null.
 * 3. readAsStringAsync on the first asset uri and return the string (or null on read failure).
 */
export async function pickAndReadBackupJsonFile(): Promise<string | null> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.length) return null;
    const uri = result.assets[0].uri;
    return await readAsStringAsync(uri, { encoding: 'utf8' });
  } catch {
    return null;
  }
}
