import { HOMOGLYPH_MAP, ZERO_WIDTH_CHARS } from "../../shared/constants.js";

/**
 * Clean text by:
 *  1. Replacing each encoded segment (from encoding findings) with its decoded version.
 *  2. Applying HOMOGLYPH_MAP substitutions (Cyrillic/Greek look-alikes → ASCII).
 *  3. Stripping all ZERO_WIDTH_CHARS.
 *
 * @param {string} text - Original text to clean.
 * @param {Array<{ type: string, encoded: string, decoded: string, index: number }>} encodingFindings
 *   Findings array returned by detectEncodings().
 * @returns {string} Cleaned/unwrapped text.
 */
export function unwrapObfuscation(text, encodingFindings = []) {
  if (!text || typeof text !== "string") return text ?? "";

  let result = text;

  // 1. Replace encoded segments with their decoded counterparts.
  //    Process findings in reverse index order so that earlier replacements
  //    do not shift the indices of later ones.
  const sortedFindings = [...encodingFindings]
    .filter((f) => f.encoded && f.decoded)
    .sort((a, b) => b.index - a.index);

  for (const finding of sortedFindings) {
    const { encoded, decoded, index } = finding;
    // Only replace the specific occurrence at the recorded index to avoid
    // unintended global substitutions.
    if (
      index >= 0 &&
      result.substring(index, index + encoded.length) === encoded
    ) {
      result =
        result.substring(0, index) +
        decoded +
        result.substring(index + encoded.length);
    } else {
      // Fallback: replace first occurrence
      result = result.replace(encoded, decoded);
    }
  }

  // 2. Apply HOMOGLYPH_MAP substitutions.
  for (const [homoglyph, ascii] of Object.entries(HOMOGLYPH_MAP)) {
    // Use split/join for global replacement without regex special-char issues.
    result = result.split(homoglyph).join(ascii);
  }

  // 3. Strip all zero-width characters.
  for (const zw of ZERO_WIDTH_CHARS) {
    result = result.split(zw).join("");
  }

  return result;
}
