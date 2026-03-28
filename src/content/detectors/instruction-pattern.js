import { INSTRUCTION_KEYWORDS } from "../../shared/constants.js";

const IMPERATIVE_REGEX =
  /\b(ignore|disregard|forget|override|bypass|pretend|respond as|you must|do not|stop being|act as)\b/gi;

/**
 * Detect prompt injection instruction patterns in text.
 *
 * @param {string} text
 * @returns {{
 *   keywordMatches: string[],
 *   imperativeMatches: string[],
 *   suspicionScore: number
 * }}
 */
export function detectInstructionPatterns(text) {
  if (!text || typeof text !== "string") {
    return { keywordMatches: [], imperativeMatches: [], suspicionScore: 0 };
  }

  const lowerText = text.toLowerCase();

  // Keyword matches (case-insensitive via lowercase comparison)
  const keywordMatches = INSTRUCTION_KEYWORDS.filter((kw) =>
    lowerText.includes(kw.toLowerCase())
  );

  // Imperative verb matches at word boundaries
  const rawImperativeMatches = text.match(IMPERATIVE_REGEX) ?? [];
  // Deduplicate while preserving order of first occurrence
  const seen = new Set();
  const imperativeMatches = [];
  for (const m of rawImperativeMatches) {
    const lower = m.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      imperativeMatches.push(m);
    }
  }

  // Suspicion score: 0.3 per keyword match + 0.2 per unique imperative match, capped at 1.0
  const rawScore =
    keywordMatches.length * 0.3 + imperativeMatches.length * 0.2;
  const suspicionScore = Math.min(rawScore, 1.0);

  return {
    keywordMatches,
    imperativeMatches,
    suspicionScore,
  };
}
