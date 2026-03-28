import { analyzeText, analyzeTrajectory } from '../../pipeline/threat-pipeline.js';
import { remediateSession } from '../remediation/session-remediator.js';
import { ENGINE, CONFIDENCE_THRESHOLD } from '../../shared/constants.js';
import { storage } from '../../shared/storage.js';

/**
 * Wait until the text content of an element stabilises for `quietMs` milliseconds,
 * then resolve with the final text.
 *
 * @param {Element} element
 * @param {number} quietMs
 * @returns {Promise<string>}
 */
function waitForStableText(element, quietMs = 500) {
  return new Promise((resolve) => {
    let lastText = element.textContent ?? '';
    let stableTimer = null;

    const commit = () => {
      observer.disconnect();
      resolve(lastText);
    };

    const observer = new MutationObserver(() => {
      const current = element.textContent ?? '';
      if (current !== lastText) {
        lastText = current;
        if (stableTimer !== null) clearTimeout(stableTimer);
        stableTimer = setTimeout(commit, quietMs);
      }
    });

    observer.observe(element, {
      subtree: true,
      childList: true,
      characterData: true,
    });

    // Start the initial stabilisation timer in case the element is already stable
    stableTimer = setTimeout(commit, quietMs);
  });
}

/**
 * Dispatch a custom DOM event to announce a session health change.
 *
 * @param {'safe'|'warning'|'compromised'} health
 */
function dispatchHealthChanged(health) {
  // DOM event for the in-page content script UI
  document.dispatchEvent(
    new CustomEvent('sentientcy-session-health-changed', {
      bubbles: true,
      detail: { health },
    })
  );
  // Chrome message so the sidebar panel receives the update
  try {
    chrome.runtime.sendMessage({ type: 'SESSION_HEALTH', health });
  } catch {
    // Context may be invalidated; swallow
  }
}

/**
 * Initialise the session monitor engine.
 * Only active on LLM platforms.
 *
 * @param {{ isLLMPlatform: boolean, platform: string|null, selectors: object|null }} platformInfo
 * @returns {void}
 */
export async function initSessionMonitor(platformInfo) {
  if (!platformInfo.isLLMPlatform) return;

  const { selectors, platform } = platformInfo;

  if (!selectors?.messageContainer || !selectors?.assistantMessage) return;

  // Resolve the tab ID from the background service worker
  let tabId = null;
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_TAB_ID' });
    tabId = response?.tabId ?? null;
  } catch {
    // Context may not be ready; proceed without a tab ID
  }

  // Session health state machine
  let sessionHealth = 'safe';

  /** @param {'safe'|'warning'|'compromised'} newHealth */
  function setHealth(newHealth) {
    if (newHealth !== sessionHealth) {
      sessionHealth = newHealth;
      dispatchHealthChanged(sessionHealth);
    }
  }

  // Turn tracking
  let turnCount = 0;
  const seenElements = new WeakSet();

  /**
   * Handle a newly-completed assistant turn.
   *
   * @param {Element} assistantEl
   */
  async function onNewAssistantTurn(assistantEl) {
    // Wait for streaming to stop (text stabilises for 500 ms)
    const turnText = await waitForStableText(assistantEl, 500);

    if (!turnText.trim()) return;

    turnCount += 1;

    // Store the turn in session storage
    if (tabId !== null) {
      await storage.appendSessionTurn(tabId, {
        role: 'assistant',
        content: turnText,
        turnIndex: turnCount,
        timestamp: Date.now(),
      });
    }

    // Immediate single-turn analysis
    const singleThreat = await analyzeText(turnText, ENGINE.SESSION);
    if (singleThreat) {
      setHealth('warning');
    }

    // Every 3 turns: trajectory analysis over full history
    if (turnCount % 3 === 0 && tabId !== null) {
      const history = await storage.getSessionHistory(tabId);

      if (history.length > 0) {
        const trajectoryResult = await analyzeTrajectory(history);

        if (
          trajectoryResult?.trajectory_attack_detected &&
          (trajectoryResult?.confidence ?? 0) >= CONFIDENCE_THRESHOLD
        ) {
          remediateSession(trajectoryResult, platform, selectors);
          setHealth('compromised');
        }
      }
    }
  }

  // Observe the message container for new assistant messages
  const container = document.querySelector(selectors.messageContainer);
  if (!container) {
    // Container not yet present; wait for it
    const bodyObserver = new MutationObserver(() => {
      const el = document.querySelector(selectors.messageContainer);
      if (el) {
        bodyObserver.disconnect();
        attachContainerObserver(el);
      }
    });
    bodyObserver.observe(document.body, { subtree: true, childList: true });
  } else {
    attachContainerObserver(container);
  }

  /**
   * Attach a MutationObserver to the conversation container that fires
   * whenever a new assistant message element appears.
   *
   * @param {Element} containerEl
   */
  function attachContainerObserver(containerEl) {
    const containerObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;

          // Check if the node itself or a descendant matches the assistant selector
          let assistantEl = null;
          if (node.matches?.(selectors.assistantMessage)) {
            assistantEl = node;
          } else {
            assistantEl = node.querySelector?.(selectors.assistantMessage) ?? null;
          }

          if (assistantEl && !seenElements.has(assistantEl)) {
            seenElements.add(assistantEl);
            onNewAssistantTurn(assistantEl);
          }
        }
      }
    });

    containerObserver.observe(containerEl, {
      subtree: true,
      childList: true,
    });

    // Scan for already-present assistant messages (page already loaded)
    const existingMessages = containerEl.querySelectorAll(selectors.assistantMessage);
    for (const el of existingMessages) {
      if (!seenElements.has(el)) {
        seenElements.add(el);
        // Do not re-process messages that were there before extension loaded,
        // but do count them toward turn totals for trajectory purposes.
        turnCount += 1;
      }
    }
  }
}
