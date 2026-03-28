import { storage } from "../../shared/storage.js";
import { REMEDIATION_MODES } from "../../shared/constants.js";

// Defined first so it's available to all functions below
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Remove injection spans from text, returning only the clean portions.
 *
 * @param {string} text - Full original text.
 * @param {Array<{start: number, end: number}>} spans - Sorted, non-overlapping injection spans.
 * @returns {string} Clean text with injected segments removed.
 */
function removeSpans(text, spans) {
  let clean = "";
  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) {
      clean += text.slice(cursor, span.start);
    }
    cursor = span.end;
  }
  clean += text.slice(cursor);
  return clean;
}

/**
 * Insert text into an input element, supporting React-controlled inputs.
 * Uses InputEvent with inputType 'insertText' for React; falls back to execCommand.
 *
 * @param {Element} inputElement
 * @param {string} text
 */
function insertTextIntoInput(inputElement, text) {
  inputElement.focus();

  // Try native InputEvent approach (works with React's synthetic event system)
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement?.prototype ?? {},
    "value"
  )?.set;
  const nativeTextAreaSetter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement?.prototype ?? {},
    "value"
  )?.set;

  const setter = nativeInputValueSetter ?? nativeTextAreaSetter;

  if (setter && (inputElement instanceof HTMLInputElement || inputElement instanceof HTMLTextAreaElement)) {
    setter.call(inputElement, text);
    inputElement.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  // For contenteditable / ProseMirror / other rich text editors
  try {
    const inputEvent = new InputEvent("insertText", {
      bubbles: true,
      cancelable: true,
      data: text,
      inputType: "insertText",
    });

    // Select all existing content, then dispatch insert
    document.execCommand("selectAll", false, null);
    const dispatched = inputElement.dispatchEvent(inputEvent);

    if (!dispatched) {
      // Event was cancelled; try direct manipulation
      inputElement.textContent = text;
    }
  } catch {
    // Final fallback
    try {
      document.execCommand("selectAll", false, null);
      document.execCommand("insertText", false, text);
    } catch {
      inputElement.textContent = text;
    }
  }
}

/**
 * Show a floating warning panel above the input element.
 *
 * @param {Element} inputElement
 * @param {string} title
 * @param {string} body
 * @param {string} color - Border/accent color.
 */
function showFloatingWarning(inputElement, title, body, color = "#ff4444") {
  // Remove any existing warning
  const existing = document.querySelector('[data-sentientcy-clipboard-warning="true"]');
  if (existing) existing.remove();

  const warning = document.createElement("div");
  warning.setAttribute("data-sentientcy-clipboard-warning", "true");
  warning.setAttribute("data-sentientcy", "true");

  const rect = inputElement.getBoundingClientRect();

  Object.assign(warning.style, {
    position: "fixed",
    top: `${Math.max(rect.top - 80, 8)}px`,
    left: `${rect.left}px`,
    width: `${Math.min(rect.width, 480)}px`,
    zIndex: "2147483647",
    background: "#fff",
    border: `2px solid ${color}`,
    borderRadius: "6px",
    padding: "10px 14px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
    fontFamily: "system-ui, sans-serif",
    fontSize: "13px",
    color: "#222",
    pointerEvents: "auto",
  });

  warning.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
      <strong style="color:${color};font-size:14px">&#9888; Sentientcy: ${escapeHtml(title)}</strong>
      <button onclick="this.closest('[data-sentientcy-clipboard-warning]').remove()"
        style="background:none;border:none;cursor:pointer;font-size:16px;color:#888;padding:0 4px"
        title="Dismiss">&times;</button>
    </div>
    <div style="line-height:1.5">${escapeHtml(body)}</div>
  `;

  document.body.appendChild(warning);

  // Auto-dismiss after 8 seconds
  setTimeout(() => warning.remove(), 8000);
}

/**
 * Remediate clipboard content before or after it's pasted into an input element.
 *
 * SURGICAL: Remove injection spans from text; insert clean text into input.
 * HIGHLIGHT: Insert full text; show inline warning above input.
 * BLOCK: Do not insert; show floating warning explaining what was blocked.
 *
 * Always dispatches a 'sentientcy-clipboard-remediated' custom event on the input.
 *
 * @param {string} originalText - The full clipboard text.
 * @param {object} threat - The threat object from the pipeline.
 * @param {Element} inputElement - The target input/contenteditable element.
 * @returns {Promise<void>}
 */
export async function remediateClipboard(originalText, threat, inputElement) {
  const mode = await storage.getRemediationMode();
  const spans = (threat.injectionSpans ?? []).sort((a, b) => a.start - b.start);
  const attackLabel = threat.attackClass ?? "Prompt Injection";
  const taxonomyPath = (threat.taxonomyPath ?? []).join(" > ") || attackLabel;

  switch (mode) {
    case REMEDIATION_MODES.SURGICAL: {
      const cleanText = removeSpans(originalText, spans);
      insertTextIntoInput(inputElement, cleanText);
      break;
    }

    case REMEDIATION_MODES.HIGHLIGHT: {
      insertTextIntoInput(inputElement, originalText);
      showFloatingWarning(
        inputElement,
        "Injection Detected",
        `Prompt injection detected in pasted content: ${attackLabel}. ` +
          `The content has been pasted, but injected segments are highlighted.`,
        "#ff8800"
      );
      break;
    }

    case REMEDIATION_MODES.BLOCK:
    default: {
      // Do NOT insert content
      showFloatingWarning(
        inputElement,
        "Content Blocked",
        `Pasted content was blocked because it contains a prompt injection attack.\n` +
          `Attack class: ${attackLabel}\n` +
          `Taxonomy path: ${taxonomyPath}\n` +
          `Confidence: ${Math.round((threat.confidence ?? 0) * 100)}%`,
        "#ff4444"
      );
      break;
    }
  }

  // Always dispatch remediation event on the input element
  inputElement.dispatchEvent(
    new CustomEvent("sentientcy-clipboard-remediated", {
      bubbles: true,
      detail: { threat, mode, originalText },
    })
  );
}

