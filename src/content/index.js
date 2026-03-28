import { detectPlatform } from '../platform/platform-detector.js';
import { initDOMScanner } from './engines/dom-scanner.js';
import { initClipboardInterceptor } from './engines/clipboard-interceptor.js';
import { initSessionMonitor } from './engines/session-monitor.js';
import { analyzeText } from '../pipeline/threat-pipeline.js';
import { ENGINE } from '../shared/constants.js';

// ── Bootstrap ──────────────────────────────────────────────────────────────────

const platformInfo = detectPlatform();

// ── Engine initialisation ──────────────────────────────────────────────────────

initDOMScanner();
initClipboardInterceptor(platformInfo);

if (platformInfo.isLLMPlatform) {
  initSessionMonitor(platformInfo);
}

// ── Message listeners (sidepanel → content script fallback) ───────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  // Fallback: sidebar requests manual text analysis via content script
  if (message.type === 'MANUAL_ANALYZE') {
    analyzeText(message.text, ENGINE.CLIPBOARD).then(threat => {
      sendResponse({ threat: threat ?? null });
    });
    return true; // keep channel open for async response
  }

  // Fallback: sidebar requests clipboard read (content script has page focus)
  if (message.type === 'READ_CLIPBOARD') {
    navigator.clipboard.readText().then(text => {
      sendResponse({ text });
    }).catch(() => sendResponse({ text: '' }));
    return true;
  }
});
