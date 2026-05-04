/**
 * FinTrack Pro — Hex ↔ RGB helpers for custom color UI.
 */

/**
 * Function: hexToRgb
 * Purpose: Parses a 6-digit CSS hex color into RGB channel values.
 *
 * Code Flow:
 * 1. Strip leading `#` and validate length is 6 hex digits.
 * 2. Parse the 24-bit integer and extract R, G, B with bit shifts.
 * 3. Return an object with r, g, b in 0–255 or null if the string is invalid.
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.replace(/^#/, '');
  if (!/^[0-9A-Fa-f]{6}$/.test(h)) return null;
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/**
 * Function: rgbToHex
 * Purpose: Converts clamped RGB integers to an uppercase `#RRGGBB` string.
 *
 * Code Flow:
 * 1. Clamp each channel into 0–255.
 * 2. Convert each channel to a two-digit hex string and concatenate.
 * 3. Return the value prefixed with `#`.
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}
