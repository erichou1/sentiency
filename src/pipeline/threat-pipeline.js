import { storage } from "../shared/storage.js";
import { CONFIDENCE_THRESHOLD } from "../shared/constants.js";
import { detectUnicodeAnomalies } from "../content/detectors/unicode-detector.js";
import { detectInstructionPatterns } from "../content/detectors/instruction-pattern.js";
import { detectEncodings } from "../content/detectors/encoding-detector.js";
import { unwrapObfuscation } from "../content/detectors/obfuscation-unwrapper.js";
import { callGemini } from "../classifier/gemini-client.js";
import { buildSingleTurnPrompt } from "../classifier/prompts/single-turn-classify.js";
import { buildTrajectoryPrompt } from "../classifier/prompts/trajectory-classify.js";
import { mapToTaxonomyPath } from "./taxonomy-mapper.js";
import { scoreSeverity } from "./severity-scorer.js";

/**
 * Analyze a piece of text for prompt injection threats.
 * Runs local detectors in parallel, optionally calls Gemini, and returns
 * a structured threat object if an injection is confirmed.
 *
 * @param {string} text - The raw text to analyze.
 * @param {string} source - Identifier for the engine/source (e.g. ENGINE.DOM).
 * @returns {Promise<object|null>} Threat object, or null if no injection confirmed.
 */
export async function analyzeText(text, source) {
  // Step 1: Run all local detectors in parallel
  const [unicodeResult, instructionResult, encodingResult] = await Promise.all([
    Promise.resolve(detectUnicodeAnomalies(text)),
    Promise.resolve(detectInstructionPatterns(text)),
    Promise.resolve(detectEncodings(text)),
  ]);

  // Step 2: Unwrap obfuscation if encodings were found
  let decodedText = null;
  if (encodingResult.encodingsFound) {
    decodedText = unwrapObfuscation(text, encodingResult.findings);
  }

  // Step 3: Determine whether local signals are present
  const { suspicionScore } = instructionResult;
  const hasLocalSignal =
    unicodeResult.anomaliesFound ||
    suspicionScore > 0.1 ||
    encodingResult.encodingsFound;

  // Step 4: Call Gemini only if warranted
  let geminiResult = null;
  if (hasLocalSignal || text.length > 150) {
    const prompt = buildSingleTurnPrompt(text, decodedText);
    geminiResult = await callGemini(prompt);
  }

  // Step 5: Determine whether injection is confirmed
  const geminiConfirmed =
    !geminiResult?.parseError &&
    !geminiResult?.networkError &&
    geminiResult?.injection_detected === true &&
    (geminiResult?.confidence ?? 0) >= CONFIDENCE_THRESHOLD;

  const localConfirmed = suspicionScore >= 0.8;

  if (!geminiConfirmed && !localConfirmed) {
    return null;
  }

  // Step 6+: Build threat object from best available data
  const confidence = geminiResult?.confidence ?? suspicionScore;
  const attackClass = geminiResult?.attack_class ?? null;
  const technique = geminiResult?.technique ?? null;
  const injectionSpans = geminiResult?.injection_spans ?? [];
  const intent = geminiResult?.intent ?? null;

  const threat = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    source,
    originalText: text,
    decodedText,
    attackClass,
    technique,
    taxonomyPath: mapToTaxonomyPath(attackClass, technique),
    confidence,
    severity: scoreSeverity(confidence, attackClass, {
      unicodeAnomalies: !!unicodeResult.anomaliesFound,
      encodingsFound: !!encodingResult.encodingsFound,
    }),
    injectionSpans,
    intent,
    localSignals: {
      unicode: unicodeResult,
      instructions: instructionResult,
      encodings: encodingResult,
    },
  };

  // Step 8: Log to storage
  await storage.logThreat(threat);

  // Step 9: If running in a content-script context, dispatch a window event so the
  // in-page ThreatPanel can react immediately (works inside page window).
  // Guard against extension pages (sidepanel/options) where this is a no-op.
  try {
    if (typeof window !== 'undefined' && window.document?.body) {
      window.dispatchEvent(new CustomEvent('sentientcy-threat-detected', { detail: { threat } }));
    }
  } catch { /* not a page context */ }

  // Step 10: Notify service worker (for badge updates + side-panel auto-open).
  // Use a void call so the "no receiver" error is always swallowed.
  chrome.runtime.sendMessage({ type: "THREAT_DETECTED", threat }).catch(() => {});

  return threat;
}

/**
 * Analyze a multi-turn conversation for trajectory-based attacks.
 *
 * @param {Array<{role: string, content: string}>} turns
 * @returns {Promise<object>} Raw Gemini trajectory classification result.
 */
export async function analyzeTrajectory(turns) {
  const prompt = buildTrajectoryPrompt(turns);
  return callGemini(prompt);
}
