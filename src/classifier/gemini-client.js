import { storage } from "../shared/storage.js";

// Try primary model first, fall back to stable model if primary returns 404/400
const MODELS = [
  "gemini-3.1-flash-lite-preview",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

/**
 * Call the Gemini API with the given prompt text.
 * Tries multiple model names in order until one succeeds.
 * Returns the raw parsed JSON, or { networkError, message } / { parseError, raw }.
 *
 * @param {string} promptText
 * @returns {Promise<object>}
 */
export async function callGemini(promptText) {
  const apiKey = await storage.getApiKey();

  if (!apiKey) {
    return { networkError: true, message: "No API key configured. Open the Sentiency sidebar → Settings to add your Gemini API key." };
  }

  const body = JSON.stringify({
    contents: [{ parts: [{ text: promptText }] }],
    generationConfig: { temperature: 0.1, topP: 0.95, maxOutputTokens: 2048 },
  });

  let lastError = null;

  for (const model of MODELS) {
    const url = `${BASE_URL}${model}:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      // 404 = model doesn't exist → try next model
      if (response.status === 404 || response.status === 400) {
        lastError = new Error(`Model ${model} not available (HTTP ${response.status})`);
        continue;
      }

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        lastError = new Error(`HTTP ${response.status}: ${errBody || response.statusText}`);
        // Don't retry on auth errors (401, 403)
        if (response.status === 401 || response.status === 403) {
          return { networkError: true, message: `API key rejected (HTTP ${response.status}). Check your key in Settings.` };
        }
        continue;
      }

      const data = await response.json();
      const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

      const stripped = responseText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```\s*$/, "")
        .trim();

      try {
        return JSON.parse(stripped);
      } catch {
        return { parseError: true, raw: responseText };
      }
    } catch (error) {
      lastError = error;
    }
  }

  return { networkError: true, message: lastError?.message ?? "All Gemini models unreachable. Check your internet connection." };
}
