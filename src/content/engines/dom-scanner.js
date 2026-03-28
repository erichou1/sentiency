import { analyzeText } from '../../pipeline/threat-pipeline.js';
import { remediateDOM } from '../remediation/dom-remediator.js';
import { ENGINE, DOM_DEBOUNCE_MS } from '../../shared/constants.js';
import { analyzeVisibility } from '../detectors/visibility-analyzer.js';

/**
 * Walk all text nodes under a root element and return their parent elements,
 * deduplicating so each parent appears only once.
 *
 * @param {Element} root
 * @returns {Element[]}
 */
function collectTextParents(root) {
  const parents = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const text = node.nodeValue?.trim() ?? '';
    if (text.length === 0) continue;
    const parent = node.parentElement;
    if (parent && !parent.hasAttribute('data-sentientcy')) {
      parents.add(parent);
    }
  }
  return Array.from(parents);
}

/**
 * Analyse a single element: check visibility, extract text, run threat pipeline.
 *
 * @param {Element} element
 * @returns {Promise<void>}
 */
// Tags whose text we never need to analyze (UI chrome, metadata)
const SKIP_TAGS = new Set([
  'SCRIPT','STYLE','NOSCRIPT','META','HEAD','TITLE','LINK',
  'BUTTON','SELECT','OPTION','NAV','FOOTER','HEADER',
]);

// Minimum text length to bother analyzing — avoids spamming Gemini on "OK" or "Cancel"
const MIN_TEXT_LENGTH = 40;

async function processElement(element) {
  if (!element || typeof element.hasAttribute !== 'function') return;
  if (element.hasAttribute('data-sentientcy')) return;
  if (SKIP_TAGS.has(element.tagName)) return;

  const text = element.textContent?.trim() ?? '';
  // Only analyze if text is substantial enough to contain an injection
  if (text.length < MIN_TEXT_LENGTH) return;

  // Fast pre-check: only call the full pipeline if there's a local signal
  // (keyword hit OR hidden element). Avoids Gemini calls on normal page text.
  const { isHidden } = analyzeVisibility(element);
  const hasKeyword = /ignore|disregard|forget|override|bypass|pretend|you are now|system prompt|new rule/i.test(text);

  if (!isHidden && !hasKeyword) return;

  const threat = await analyzeText(text, ENGINE.DOM);
  if (threat) {
    remediateDOM(element, threat);
  }
}

/**
 * Initialise the DOM scanner engine.
 * Sets up a debounced MutationObserver on document.body and performs
 * a full initial scan of all text nodes.
 *
 * @returns {void}
 */
export function initDOMScanner() {
  let debounceTimer = null;

  // --- MutationObserver ---
  const observer = new MutationObserver((mutations) => {
    // Collect added / modified elements from this batch
    const candidates = new Set();

    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Skip Sentientcy-owned nodes
            if (!node.hasAttribute('data-sentientcy')) {
              candidates.add(node);
            }
          } else if (node.nodeType === Node.TEXT_NODE && node.parentElement) {
            if (!node.parentElement.hasAttribute('data-sentientcy')) {
              candidates.add(node.parentElement);
            }
          }
        }
      } else if (mutation.type === 'characterData') {
        const parent = mutation.target.parentElement;
        if (parent && !parent.hasAttribute('data-sentientcy')) {
          candidates.add(parent);
        }
      }
    }

    if (candidates.size === 0) return;

    // Debounce: reset timer on each batch
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(async () => {
      debounceTimer = null;
      for (const element of candidates) {
        await processElement(element);
      }
    }, DOM_DEBOUNCE_MS);
  });

  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });

  // --- Full initial page scan (gated: only runs on elements with local signals) ---
  // processElement already gates on isHidden || hasKeyword, so this is safe:
  // it won't call Gemini on normal page text, only on suspicious elements.
  const initialParents = collectTextParents(document.body);
  // Stagger processing to avoid a burst on page load
  initialParents.forEach((el, i) => {
    setTimeout(() => processElement(el), i * 20);
  });
}
