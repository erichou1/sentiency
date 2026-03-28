import { storage } from '../shared/storage.js';

// ── Side panel — open on toolbar icon click ────────────────────────────────────

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(() => {});

// ── Per-tab threat count tracking ──────────────────────────────────────────────

/** @type {Map<number, number>} tabId → threat count */
const threatCounts = new Map();

const BADGE_COLORS = {
  CRITICAL: '#dc2626',
  HIGH: '#ea580c',
  MEDIUM: '#ca8a04',
  LOW: '#2563eb',
};

/**
 * Update the extension badge for a given tab.
 *
 * @param {number} tabId
 * @param {number} count
 * @param {string} [severity] - Highest severity to determine badge colour.
 */
function updateBadge(tabId, count, severity) {
  const text = count > 0 ? String(count) : '';
  const color = BADGE_COLORS[severity] ?? '#dc2626';

  chrome.action.setBadgeText({ text, tabId });

  if (count > 0) {
    chrome.action.setBadgeBackgroundColor({ color, tabId });
  }
}

// ── Message handler ────────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender?.tab?.id ?? null;

  switch (message.type) {
    // ── GET_TAB_ID ────────────────────────────────────────────────────────────
    case 'GET_TAB_ID': {
      sendResponse({ tabId });
      return false;
    }

    // ── THREAT_DETECTED ───────────────────────────────────────────────────────
    case 'THREAT_DETECTED': {
      if (tabId === null) break;

      const threat = message.threat ?? {};
      const severity = threat.severity ?? 'HIGH';

      const current = threatCounts.get(tabId) ?? 0;
      const next = current + 1;
      threatCounts.set(tabId, next);

      updateBadge(tabId, next, severity);

      // Auto-open the side panel so the user sees the threat immediately.
      // Only valid when the message came from a real tab (not from the sidepanel itself).
      if (tabId !== null) {
        chrome.sidePanel.open({ tabId }).catch(() => {});
      }

      // Relay the message to any open extension pages (sidepanel / options)
      chrome.runtime.sendMessage(message).catch(() => {
        // No receivers open; swallow the error
      });

      // Relay back to the originating tab's content script
      if (tabId !== null) {
        chrome.tabs.sendMessage(tabId, message).catch(() => {});
      }

      sendResponse({ ok: true, count: next });
      return false;
    }

    // ── CLEAR_THREATS ─────────────────────────────────────────────────────────
    case 'CLEAR_THREATS': {
      if (tabId === null) break;

      threatCounts.delete(tabId);

      chrome.action.setBadgeText({ text: '', tabId });

      sendResponse({ ok: true });
      return false;
    }

    default:
      break;
  }
});

// ── Tab lifecycle ──────────────────────────────────────────────────────────────

chrome.tabs.onRemoved.addListener((tabId) => {
  threatCounts.delete(tabId);
  storage.clearSession(tabId).catch(() => {});
});
