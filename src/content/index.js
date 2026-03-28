import React from 'react';
import ReactDOM from 'react-dom/client';
import './ui/styles/panel.css';

import { detectPlatform } from '../platform/platform-detector.js';
import { initDOMScanner } from './engines/dom-scanner.js';
import { initClipboardInterceptor } from './engines/clipboard-interceptor.js';
import { initSessionMonitor } from './engines/session-monitor.js';
import { initShadowHost } from './ui/shadow-host.js';
import { ThreatPanel } from './ui/components/ThreatPanel.jsx';
import { analyzeText } from '../pipeline/threat-pipeline.js';
import { ENGINE } from '../shared/constants.js';

// ── Bootstrap ──────────────────────────────────────────────────────────────────

const platformInfo = detectPlatform();
const shadowRoot = initShadowHost();

// ── Threat panel — rendered once, always mounted as persistent sidebar ─────────

const threatPanelContainer = document.createElement('div');
shadowRoot.appendChild(threatPanelContainer);
const threatPanelRoot = ReactDOM.createRoot(threatPanelContainer);

// Track current threat so re-renders carry forward
let currentThreat = null;

/**
 * Render (or update) the ThreatPanel with the given threat.
 * ThreatPanel manages its own open/closed state; passing a new threat
 * auto-opens the panel.
 *
 * @param {object|null} threat
 */
function renderThreatPanel(threat) {
  currentThreat = threat ?? null;
  threatPanelRoot.render(
    <ThreatPanel
      threat={currentThreat}
      onDismiss={() => {
        currentThreat = null;
        renderThreatPanel(null);
      }}
    />
  );
}

// Initial render — sidebar visible but no active threat
renderThreatPanel(null);

// ── Engine initialisation ──────────────────────────────────────────────────────

initDOMScanner();
initClipboardInterceptor(platformInfo);

if (platformInfo.isLLMPlatform) {
  initSessionMonitor(platformInfo);
}

// ── Message listeners ──────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'THREAT_DETECTED') {
    renderThreatPanel(message.threat ?? null);
    return false;
  }

  // Sidebar requests manual text analysis
  if (message.type === 'MANUAL_ANALYZE') {
    analyzeText(message.text, ENGINE.CLIPBOARD).then(threat => {
      sendResponse({ threat: threat ?? null });
    });
    return true; // keep channel open for async response
  }

  // Sidebar requests clipboard read (content script has page access)
  if (message.type === 'READ_CLIPBOARD') {
    navigator.clipboard.readText().then(text => {
      sendResponse({ text });
    }).catch(() => sendResponse({ text: '' }));
    return true;
  }

  // Sidebar triggers a manual clipboard scan
  if (message.type === 'SCAN_CLIPBOARD') {
    navigator.clipboard.readText().then(async text => {
      if (!text) return;
      const threat = await analyzeText(text, 'CLIPBOARD_INTERCEPTOR');
      if (threat) renderThreatPanel(threat);
    }).catch(() => {});
    return false;
  }
});

// ── Window event listener (direct dispatch from threat-pipeline) ───────────────

window.addEventListener('sentientcy-threat-detected', (e) => {
  renderThreatPanel(e.detail.threat);
});
