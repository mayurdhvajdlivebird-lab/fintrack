/**
 * FinTrack Pro — Persist category icon images under the app document directory.
 */

import {
  copyAsync,
  deleteAsync,
  documentDirectory,
  getInfoAsync,
  makeDirectoryAsync,
} from 'expo-file-system/legacy';
import { generateId } from './formatters';

/**
 * Function: getCategoryIconsDirectory
 * Purpose: Returns the absolute directory URI used for all category icon files.
 *
 * Code Flow:
 * 1. Read `documentDirectory` from expo-file-system legacy API.
 * 2. Append the fixed subdirectory name `category-icons/`.
 * 3. Return the concatenated path string.
 */
export function getCategoryIconsDirectory(): string {
  const base = documentDirectory;
  if (!base) return 'category-icons/';
  return `${base}category-icons/`;
}

/**
 * Function: ensureCategoryIconsDirectory
 * Purpose: Creates the category-icons folder if it does not exist yet.
 *
 * Code Flow:
 * 1. Resolve the target directory via getCategoryIconsDirectory.
 * 2. Call getInfoAsync to test existence.
 * 3. If missing, call makeDirectoryAsync with intermediates enabled.
 */
export async function ensureCategoryIconsDirectory(): Promise<void> {
  const dir = getCategoryIconsDirectory();
  const info = await getInfoAsync(dir);
  if (!info.exists) {
    await makeDirectoryAsync(dir, { intermediates: true });
  }
}

/**
 * Function: stagePickedCategoryIcon
 * Purpose: Copies a library/camera image URI into a staging file for preview and later commit.
 *
 * Code Flow:
 * 1. Ensure the icons directory exists via ensureCategoryIconsDirectory.
 * 2. Build a unique staging filename using generateId.
 * 3. copyAsync from the picker source URI to the staging path.
 * 4. Return the staging file URI for UI and save logic.
 */
export async function stagePickedCategoryIcon(sourceUri: string): Promise<string> {
  await ensureCategoryIconsDirectory();
  const dest = `${getCategoryIconsDirectory()}staging_${generateId()}.jpg`;
  await copyAsync({ from: sourceUri, to: dest });
  return dest;
}

/**
 * Function: isStagingCategoryIconUri
 * Purpose: Detects whether a URI points to a temporary staging file (safe to discard on cancel).
 *
 * Code Flow:
 * 1. Return false if the value is falsy.
 * 2. Return whether the string includes the staging marker substring.
 */
export function isStagingCategoryIconUri(uri: string | null | undefined): boolean {
  if (!uri) return false;
  return uri.includes('staging_');
}

/**
 * Function: commitStagedCategoryIcon
 * Purpose: Writes a staged icon into the canonical per-category file and removes the staging file.
 *
 * Code Flow:
 * 1. If stagingUri is null, return null (emoji-only category).
 * 2. If uri is not staging, treat it as already committed and return unchanged.
 * 3. Define final path as `{dir}{categoryId}.jpg`.
 * 4. copyAsync from staging to final (overwrites prior icon), then deleteAsync staging.
 * 5. Return the final file URI.
 */
export async function commitStagedCategoryIcon(
  stagingUri: string | null,
  categoryId: string,
): Promise<string | null> {
  if (!stagingUri) return null;
  if (!isStagingCategoryIconUri(stagingUri)) return stagingUri;
  await ensureCategoryIconsDirectory();
  const finalUri = `${getCategoryIconsDirectory()}${categoryId}.jpg`;
  await copyAsync({ from: stagingUri, to: finalUri });
  await deleteAsync(stagingUri, { idempotent: true });
  return finalUri;
}

/**
 * Function: discardStagingCategoryIconIfNeeded
 * Purpose: Deletes a staging icon file when the user cancels or abandons a draft pick.
 *
 * Code Flow:
 * 1. If uri is missing or not a staging uri, return immediately.
 * 2. deleteAsync on the uri with idempotent true to ignore missing files.
 */
export async function discardStagingCategoryIconIfNeeded(
  uri: string | null | undefined,
): Promise<void> {
  if (!uri || !isStagingCategoryIconUri(uri)) return;
  await deleteAsync(uri, { idempotent: true });
}

/**
 * Function: deleteCategoryIconFileIfExists
 * Purpose: Removes a persisted category icon file from disk (e.g. on category delete or icon clear).
 *
 * Code Flow:
 * 1. Skip if uri is falsy or still staging (staging handled elsewhere).
 * 2. deleteAsync with idempotent true.
 */
export async function deleteCategoryIconFileIfExists(
  uri: string | null | undefined,
): Promise<void> {
  if (!uri || isStagingCategoryIconUri(uri)) return;
  await deleteAsync(uri, { idempotent: true });
}
