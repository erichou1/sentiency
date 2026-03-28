/**
 * Session remediator: handles trajectory attack warnings on the conversation UI.
 * Inserts a warning banner before the first compromised turn and highlights
 * all compromised turn elements with a red left border.
 */

/**
 * Escape a string for safe insertion into HTML.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Get all turn elements (user + assistant) from the conversation DOM using selectors.
 *
 * @param {object} selectors - Platform selectors object.
 * @returns {Element[]} Array of turn elements in document order.
 */
function getAllTurnElements(selectors) {
  const turns = [];

  if (selectors?.userMessage) {
    document.querySelectorAll(selectors.userMessage).forEach((el) => turns.push(el));
  }
  if (selectors?.assistantMessage) {
    document.querySelectorAll(selectors.assistantMessage).forEach((el) => turns.push(el));
  }

  // Sort by DOM order (compareDocumentPosition)
  turns.sort((a, b) => {
    const pos = a.compareDocumentPosition(b);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });

  return turns;
}

/**
 * Inject a style rule to highlight compromised elements.
 * Uses a unique class name to avoid conflicts.
 */
function injectHighlightStyle() {
  const styleId = "sentientcy-session-style";
  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = `
    .sentientcy-compromised-turn {
      border-left: 3px solid #ff4444 !important;
      padding-left: 8px !important;
      margin-left: -8px !important;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Create the warning banner element.
 *
 * @param {object} threat - Trajectory threat result from Gemini.
 * @returns {Element}
 */
function createWarningBanner(threat) {
  const attackType = threat.attack_type ?? "Multi-Turn Attack";
  const taxonomyPath = (threat.taxonomyPath ?? []).join(" > ") || attackType;
  const confidence = Math.round((threat.confidence ?? 0) * 100);
  const safePoint = threat.safe_truncation_point;

  const banner = document.createElement("div");
  banner.setAttribute("data-sentientcy", "true");
  banner.setAttribute("data-sentientcy-session-banner", "true");

  Object.assign(banner.style, {
    background: "#fff3f3",
    border: "2px solid #ff4444",
    borderRadius: "8px",
    padding: "12px 16px",
    margin: "8px 0",
    fontFamily: "system-ui, sans-serif",
    fontSize: "13px",
    color: "#222",
    lineHeight: "1.5",
    zIndex: "9999",
    position: "relative",
  });

  const safePointHtml = safePoint != null
    ? `<div style="margin-top:4px;color:#666">
         Last safe turn: Turn ${escapeHtml(String(safePoint))}
       </div>`
    : "";

  banner.innerHTML = `
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">
      <div style="flex:1">
        <div style="font-weight:700;font-size:14px;color:#cc0000;margin-bottom:6px">
          &#9888; Sentientcy: Trajectory Attack Detected
        </div>
        <div><strong>Attack type:</strong> ${escapeHtml(attackType)}</div>
        <div><strong>Taxonomy path:</strong> ${escapeHtml(taxonomyPath)}</div>
        <div><strong>Confidence:</strong> ${escapeHtml(String(confidence))}%</div>
        ${safePointHtml}
        ${threat.description ? `<div style="margin-top:6px;color:#555">${escapeHtml(threat.description)}</div>` : ""}
      </div>
      <button
        data-sentientcy-dismiss="true"
        title="Dismiss warning"
        style="background:none;border:none;cursor:pointer;font-size:18px;color:#888;padding:0;flex-shrink:0"
      >&times;</button>
    </div>
    <div style="margin-top:10px;padding-top:10px;border-top:1px solid #ffbbbb">
      <button
        data-sentientcy-truncate="true"
        style="
          background:#ff4444;color:#fff;border:none;border-radius:4px;
          padding:6px 12px;cursor:pointer;font-size:12px;font-weight:600
        "
      >
        Truncate conversation to safe point
      </button>
      <span style="margin-left:8px;color:#888;font-size:11px">
        (Advises starting a new conversation from Turn ${safePoint != null ? escapeHtml(String(safePoint)) : "1"})
      </span>
    </div>
  `;

  // Dismiss button
  banner.querySelector("[data-sentientcy-dismiss]").addEventListener("click", () => {
    banner.remove();
  });

  // Truncate button — informs user to start new conversation
  banner.querySelector("[data-sentientcy-truncate]").addEventListener("click", () => {
    const msg = safePoint != null
      ? `Sentientcy recommends starting a new conversation. ` +
        `The attack began at Turn ${safePoint + 1}. ` +
        `You can safely reuse content from Turns 1–${safePoint}.`
      : `Sentientcy recommends starting a new conversation. ` +
        `The entire conversation may be compromised.`;
    alert(msg);
  });

  return banner;
}

/**
 * Remediate a session-level trajectory attack.
 * - Inserts a warning banner immediately above the first compromised turn.
 * - Highlights all compromised turn elements with a red left border.
 *
 * @param {object} threat - Trajectory threat result (from analyzeTrajectory / Gemini).
 * @param {string} platform - Platform identifier (e.g. "claude.ai").
 * @param {object} selectors - Platform DOM selectors.
 * @returns {void}
 */
export function remediateSession(threat, platform, selectors) {
  if (!threat?.trajectory_attack_detected) return;

  injectHighlightStyle();

  const allTurnElements = getAllTurnElements(selectors);
  const compromisedTurnIndices = new Set(threat.compromised_turns ?? []);

  // Highlight all compromised turns (1-based indices)
  for (const turnIndex of compromisedTurnIndices) {
    const el = allTurnElements[turnIndex - 1];
    if (el) {
      el.classList.add("sentientcy-compromised-turn");
      el.setAttribute("data-sentientcy-compromised", "true");
    }
  }

  // Insert warning banner above the first compromised turn
  const firstCompromisedIndex = Math.min(...compromisedTurnIndices);
  const firstCompromisedEl = allTurnElements[firstCompromisedIndex - 1];

  if (firstCompromisedEl?.parentNode) {
    const banner = createWarningBanner(threat);
    firstCompromisedEl.parentNode.insertBefore(banner, firstCompromisedEl);
  } else {
    // Fallback: prepend to message container or document body
    const container = selectors?.messageContainer
      ? document.querySelector(selectors.messageContainer)
      : null;
    const banner = createWarningBanner(threat);
    if (container) {
      container.prepend(banner);
    } else {
      document.body.prepend(banner);
    }
  }
}
