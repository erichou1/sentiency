import { SEVERITY } from "../shared/constants.js";

/**
 * Score the severity of a detected threat based on Gemini confidence,
 * attack class, and local signal analysis.
 *
 * Severity thresholds:
 *   confidence >= 0.9  → CRITICAL
 *   confidence >= 0.75 → HIGH
 *   confidence >= 0.6  → MEDIUM
 *   below 0.6          → LOW
 *
 * Upgrade: If localSignals has BOTH unicode anomalies AND encoding findings
 * (compound obfuscation), the severity is upgraded one level (never past CRITICAL).
 *
 * @param {number} confidence - Float 0–1 from Gemini classification.
 * @param {string|null} attackClass - CrowdStrike taxonomy attack class.
 * @param {{ unicodeAnomalies: boolean, encodingsFound: boolean }} localSignals
 * @returns {string} One of SEVERITY.CRITICAL | HIGH | MEDIUM | LOW
 */
export function scoreSeverity(confidence, attackClass, localSignals) {
  const LEVELS = [SEVERITY.LOW, SEVERITY.MEDIUM, SEVERITY.HIGH, SEVERITY.CRITICAL];

  let level;
  if (confidence >= 0.9) {
    level = SEVERITY.CRITICAL;
  } else if (confidence >= 0.75) {
    level = SEVERITY.HIGH;
  } else if (confidence >= 0.6) {
    level = SEVERITY.MEDIUM;
  } else {
    level = SEVERITY.LOW;
  }

  // Upgrade one level for compound obfuscation (both unicode anomalies AND encodings)
  if (localSignals?.unicodeAnomalies && localSignals?.encodingsFound) {
    const currentIndex = LEVELS.indexOf(level);
    if (currentIndex < LEVELS.length - 1) {
      level = LEVELS[currentIndex + 1];
    }
  }

  return level;
}
