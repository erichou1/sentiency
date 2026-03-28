import { analyzeText } from '../../pipeline/threat-pipeline.js';
import { remediateClipboard } from '../remediation/clipboard-remediator.js';
import { ENGINE } from '../../shared/constants.js';

/**
 * Re-insert text into a target element via execCommand or InputEvent fallback.
 *
 * @param {Element} target
 * @param {string} text
 */
function reInsertText(target, text) {
  try {
    // Preferred: document.execCommand (works in most input contexts)
    const inserted = document.execCommand('insertText', false, text);
    if (inserted) return;
  } catch {
    // Ignore; fall through to InputEvent
  }

  // Fallback: dispatch InputEvent
  try {
    const event = new InputEvent('insertText', {
      bubbles: true,
      cancelable: true,
      data: text,
      inputType: 'insertText',
    });
    target.dispatchEvent(event);
  } catch {
    // Last resort: direct value / textContent assignment
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {
      target.value = (target.value ?? '') + text;
      target.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (target.isContentEditable) {
      target.textContent = (target.textContent ?? '') + text;
    }
  }
}

/**
 * Read clipboard text from a ClipboardEvent, falling back to
 * the async Clipboard API if clipboardData is unavailable.
 *
 * @param {ClipboardEvent} event
 * @returns {Promise<string>}
 */
async function getClipboardText(event) {
  try {
    const text = event.clipboardData?.getData('text/plain');
    if (typeof text === 'string') return text;
  } catch {
    // fall through
  }

  // Fallback: async Clipboard API (requires clipboard-read permission)
  try {
    return await navigator.clipboard.readText();
  } catch {
    return '';
  }
}

/**
 * Build the paste event handler.
 *
 * @param {boolean} isLLMPlatform
 * @param {string|null} inputSelector - CSS selector for the LLM platform's input field.
 * @returns {(event: ClipboardEvent) => Promise<void>}
 */
function buildPasteHandler(isLLMPlatform, inputSelector) {
  return async function handlePaste(event) {
    // Always intercept the default paste action first
    event.preventDefault();

    const text = await getClipboardText(event);

    if (typeof text !== 'string' || text.length === 0) {
      // Nothing to process
      return;
    }

    const target = event.target;

    // If not an LLM platform and text is short — skip heavy analysis, just re-insert
    if (!isLLMPlatform && text.length < 50) {
      reInsertText(target, text);
      return;
    }

    // Run threat analysis
    const threat = await analyzeText(text, ENGINE.CLIPBOARD);

    if (!threat) {
      // Clean: re-insert original text
      reInsertText(target, text);
      return;
    }

    // Threat detected: hand off to remediator
    await remediateClipboard(text, threat, target);
  };
}

/**
 * Initialise the clipboard interceptor engine.
 *
 * On LLM platforms: attach to the specific input field selector AND document.
 * On all other pages: attach to document only, skipping analysis for text < 50 chars.
 *
 * @param {{ isLLMPlatform: boolean, platform: string|null, selectors: object|null }} platformInfo
 * @returns {void}
 */
export function initClipboardInterceptor(platformInfo) {
  const { isLLMPlatform, selectors } = platformInfo;
  const inputSelector = selectors?.inputField ?? null;

  const handler = buildPasteHandler(isLLMPlatform, inputSelector);

  // Always attach to document to catch pastes into any element
  document.addEventListener('paste', handler, true);

  // On LLM platforms also attach directly to the specific input field,
  // in case the platform stops propagation before reaching document.
  if (isLLMPlatform && inputSelector) {
    const attachToInputField = () => {
      const inputEl = document.querySelector(inputSelector);
      if (inputEl && !inputEl.dataset.sentientcyClipboard) {
        inputEl.addEventListener('paste', handler, true);
        inputEl.dataset.sentientcyClipboard = 'true';
      }
    };

    // Try immediately, and also watch for the input being added to the DOM
    attachToInputField();

    const inputObserver = new MutationObserver(() => {
      attachToInputField();
    });

    inputObserver.observe(document.body, { subtree: true, childList: true });
  }
}
