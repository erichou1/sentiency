import { storage } from "../../shared/storage.js";
import { REMEDIATION_MODES } from "../../shared/constants.js";

/**
 * Create and attach a shadow-DOM badge adjacent to the given element.
 * The badge displays the threat severity and taxonomy class.
 *
 * @param {Element} element - The DOM element to attach the badge next to.
 * @param {object} threat - The threat object.
 */
function attachBadge(element, threat) {
  const badge = document.createElement("span");
  badge.setAttribute("data-sentientcy", "true");

  const shadow = badge.attachShadow({ mode: "open" });

  const severityColors = {
    CRITICAL: "#cc0000",
    HIGH: "#e65c00",
    MEDIUM: "#cc8800",
    LOW: "#558800",
  };

  const color = severityColors[threat.severity] ?? "#555555";
  const label = threat.attackClass ?? (threat.taxonomyPath?.[0] ?? "Injection");

  shadow.innerHTML = `
    <style>
      :host {
        display: inline-block;
        vertical-align: middle;
        margin-left: 6px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: ${color};
        color: #ffffff;
        font-size: 11px;
        font-family: system-ui, sans-serif;
        font-weight: 600;
        padding: 2px 6px;
        border-radius: 4px;
        cursor: default;
        white-space: nowrap;
        user-select: none;
      }
      .icon {
        font-style: normal;
      }
    </style>
    <span class="badge" title="Sentientcy: ${label}">
      <span class="icon">&#9888;</span>
      ${threat.severity}: ${label}
    </span>
  `;

  // Insert badge immediately after the element
  if (element.parentNode) {
    element.parentNode.insertBefore(badge, element.nextSibling);
  }
}

/**
 * Remove overlapping injection spans by merging overlapping ranges,
 * then sort them by start position.
 *
 * @param {Array<{start: number, end: number, text: string}>} spans
 * @returns {Array<{start: number, end: number, text: string}>}
 */
function mergeSpans(spans) {
  if (!spans || spans.length === 0) return [];

  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const merged = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const current = sorted[i];
    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end);
      last.text = last.text; // keep first span's text label
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
}

/**
 * Remediate a DOM element based on the current remediation mode.
 *
 * SURGICAL: Reconstruct text from originalText minus injectionSpans.
 * HIGHLIGHT: Wrap each injection span in a <mark> element.
 * BLOCK: Replace element innerHTML with a blocked-content notice.
 *
 * In all modes, attaches a shadow-DOM badge adjacent to the element.
 *
 * @param {Element} element - The DOM element containing the threat text.
 * @param {object} threat - The threat object from the pipeline.
 * @returns {Promise<void>}
 */
export async function remediateDOM(element, threat) {
  const mode = await storage.getRemediationMode();
  const originalText = threat.originalText ?? element.textContent ?? "";
  const spans = mergeSpans(threat.injectionSpans ?? []);

  switch (mode) {
    case REMEDIATION_MODES.SURGICAL: {
      // Reconstruct clean text by removing injection spans
      let cleanText = "";
      let cursor = 0;
      for (const span of spans) {
        if (span.start > cursor) {
          cleanText += originalText.slice(cursor, span.start);
        }
        cursor = span.end;
      }
      cleanText += originalText.slice(cursor);
      element.textContent = cleanText.trim();
      break;
    }

    case REMEDIATION_MODES.HIGHLIGHT: {
      if (spans.length === 0) {
        // Nothing to highlight; leave text intact
        break;
      }

      // Build highlighted HTML safely
      let html = "";
      let cursor = 0;

      for (const span of spans) {
        if (span.start > cursor) {
          html += escapeHtml(originalText.slice(cursor, span.start));
        }
        const spanText = escapeHtml(originalText.slice(span.start, span.end));
        html +=
          `<mark style="background:#ff4444;color:white;border-radius:3px;padding:0 2px" ` +
          `data-sentientcy-injection="true">${spanText}</mark>`;
        cursor = span.end;
      }
      html += escapeHtml(originalText.slice(cursor));

      element.innerHTML = html;
      break;
    }

    case REMEDIATION_MODES.BLOCK:
    default: {
      const attackLabel = threat.attackClass ?? "Prompt Injection";
      element.innerHTML =
        `<span style="color:#ff4444;font-style:italic">` +
        `[Content blocked by Sentientcy: ${escapeHtml(attackLabel)} detected]` +
        `</span>`;
      break;
    }
  }

  // Attach severity badge in all modes
  attachBadge(element, threat);
}

/**
 * Escape a string for safe insertion into HTML.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
