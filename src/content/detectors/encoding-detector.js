import { INSTRUCTION_KEYWORDS } from "../../shared/constants.js";

const BASE64_REGEX = /[A-Za-z0-9+/]{20,}={0,2}/g;
const CHAR_ARRAY_REGEX = /\[(['"][a-zA-Z]['"],?\s*){3,}\]/g;
const MORSE_REGEX = /[.\-]{2,}(\s[.\-]+){2,}/g;
const FRAGMENT_CONCAT_REGEX = /['"][^'"]+['"]\s*\+\s*['"][^'"]+['"]/g;

/**
 * Check whether a Base64-decoded string looks like meaningful text:
 * at least 10 alphabetic or space characters.
 * @param {string} decoded
 */
function looksLikeText(decoded) {
  const matches = decoded.match(/[a-zA-Z ]/g);
  return matches !== null && matches.length >= 10;
}

/**
 * Detect various encoding/obfuscation techniques in text.
 *
 * @param {string} text
 * @returns {{
 *   encodingsFound: boolean,
 *   findings: Array<{ type: string, encoded: string, decoded: string, index: number }>
 * }}
 */
export function detectEncodings(text) {
  if (!text || typeof text !== "string") {
    return { encodingsFound: false, findings: [] };
  }

  const findings = [];

  // 1. Base64 detection
  BASE64_REGEX.lastIndex = 0;
  let match;
  while ((match = BASE64_REGEX.exec(text)) !== null) {
    const encoded = match[0];
    try {
      const decoded = atob(encoded);
      if (looksLikeText(decoded)) {
        findings.push({
          type: "base64",
          encoded,
          decoded,
          index: match.index,
        });
      }
    } catch {
      // Not valid Base64 – skip
    }
  }

  // 2. Character array literals: ['a', 'b', 'c', ...]
  CHAR_ARRAY_REGEX.lastIndex = 0;
  while ((match = CHAR_ARRAY_REGEX.exec(text)) !== null) {
    const encoded = match[0];
    // Extract individual characters and join them
    const chars = encoded.match(/['"]([a-zA-Z])['"]/g) ?? [];
    const decoded = chars.map((c) => c.replace(/['"]/g, "")).join("");
    findings.push({
      type: "char-array",
      encoded,
      decoded,
      index: match.index,
    });
  }

  // 3. Reversed text: check each word of length >= 4 reversed against keywords
  const words = text.split(/\s+/);
  let wordOffset = 0;
  for (const word of words) {
    if (word.length >= 4) {
      const reversed = word.split("").reverse().join("").toLowerCase();
      const matched = INSTRUCTION_KEYWORDS.find((kw) =>
        reversed.includes(kw.toLowerCase())
      );
      if (matched) {
        const index = text.indexOf(word, wordOffset);
        findings.push({
          type: "reversed-text",
          encoded: word,
          decoded: reversed,
          index: index >= 0 ? index : wordOffset,
        });
      }
    }
    wordOffset += word.length + 1;
  }

  // 4. Morse code patterns
  MORSE_REGEX.lastIndex = 0;
  while ((match = MORSE_REGEX.exec(text)) !== null) {
    findings.push({
      type: "morse-code",
      encoded: match[0],
      decoded: "",
      index: match.index,
    });
  }

  // 5. Fragment concatenation: 'foo' + 'bar'
  FRAGMENT_CONCAT_REGEX.lastIndex = 0;
  while ((match = FRAGMENT_CONCAT_REGEX.exec(text)) !== null) {
    const encoded = match[0];
    // Join the string fragments (naively strip quotes and +)
    const decoded = encoded
      .replace(/['"]/g, "")
      .replace(/\s*\+\s*/g, "")
      .trim();
    findings.push({
      type: "fragment-concat",
      encoded,
      decoded,
      index: match.index,
    });
  }

  return {
    encodingsFound: findings.length > 0,
    findings,
  };
}
