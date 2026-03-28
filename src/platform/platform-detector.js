import { LLM_PLATFORMS } from "../shared/constants.js";
import { SELECTORS } from "./selectors.js";

/**
 * Detect whether the current page is a supported LLM platform.
 *
 * @returns {{ isLLMPlatform: boolean, platform: string|null, selectors: object|null }}
 */
export function detectPlatform() {
  const hostname = window.location.hostname;

  const platform = LLM_PLATFORMS.find((p) => hostname === p || hostname.endsWith("." + p)) ?? null;

  if (!platform) {
    return { isLLMPlatform: false, platform: null, selectors: null };
  }

  // Normalize: look up selectors using the exact matched platform key
  const matchedKey = Object.keys(SELECTORS).find(
    (key) => hostname === key || hostname.endsWith("." + key)
  );

  return {
    isLLMPlatform: true,
    platform,
    selectors: matchedKey ? SELECTORS[matchedKey] : null,
  };
}
