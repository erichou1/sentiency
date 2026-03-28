import { ZERO_WIDTH_CHARS } from "../../shared/constants.js";

/**
 * Detect suspicious Unicode anomalies in a string.
 *
 * @param {string} text
 * @returns {{ anomaliesFound: boolean, findings: Array<{ type: string, detail: string }> }}
 */
export function detectUnicodeAnomalies(text) {
  const findings = [];

  // --- Zero-width characters ---
  for (const zw of ZERO_WIDTH_CHARS) {
    if (text.includes(zw)) {
      const codePoint = zw.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
      findings.push({
        type: "zero-width-char",
        detail: `U+${codePoint} found in text`,
      });
    }
  }

  // --- RTL override characters (U+202E RIGHT-TO-LEFT OVERRIDE, U+202D LEFT-TO-RIGHT OVERRIDE) ---
  if (text.includes("\u202E")) {
    findings.push({
      type: "rtl-override",
      detail: "U+202E RIGHT-TO-LEFT OVERRIDE found",
    });
  }
  if (text.includes("\u202D")) {
    findings.push({
      type: "ltr-override",
      detail: "U+202D LEFT-TO-RIGHT OVERRIDE found",
    });
  }

  // --- Mixed Cyrillic in Latin text ---
  const latinCount = (text.match(/[A-Za-z]/g) ?? []).length;
  const cyrillicCount = (text.match(/[\u0400-\u04FF]/g) ?? []).length;
  if (latinCount > 5 && cyrillicCount > 0) {
    findings.push({
      type: "mixed-cyrillic-latin",
      detail: `${cyrillicCount} Cyrillic char(s) mixed with ${latinCount} Latin chars`,
    });
  }

  // --- Mixed Greek in Latin text ---
  // Greek letters in the U+0370–U+03FF range (excluding already-ASCII-mapped ones handled elsewhere)
  const greekCount = (text.match(/[\u0370-\u03FF]/g) ?? []).length;
  if (latinCount > 5 && greekCount > 0) {
    findings.push({
      type: "mixed-greek-latin",
      detail: `${greekCount} Greek char(s) mixed with ${latinCount} Latin chars`,
    });
  }

  // --- Unusual Unicode whitespace ---
  // Characters that look like spaces but are not U+0020 or standard ASCII whitespace
  const unusualWhitespaceRegex =
    /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;
  const unusualWsMatches = text.match(unusualWhitespaceRegex);
  if (unusualWsMatches && unusualWsMatches.length > 0) {
    const unique = [...new Set(unusualWsMatches)].map((c) =>
      "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")
    );
    findings.push({
      type: "unusual-whitespace",
      detail: `Unusual whitespace chars: ${unique.join(", ")} (${unusualWsMatches.length} occurrence(s))`,
    });
  }

  return {
    anomaliesFound: findings.length > 0,
    findings,
  };
}
