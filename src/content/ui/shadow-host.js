/**
 * Initialise the Sentiency shadow DOM host element.
 *
 * Creates a top-level <div data-sentientcy="true"> appended to document.body
 * with an open shadow root. Injects the compiled content.css into the shadow
 * root so Tailwind utility classes are scoped inside it.
 *
 * @returns {ShadowRoot}
 */
export function initShadowHost() {
  const hostEl = document.createElement('div');
  hostEl.setAttribute('data-sentientcy', 'true');
  hostEl.setAttribute('data-sentientcy-host', 'true');

  Object.assign(hostEl.style, {
    position: 'fixed',
    top: '0',
    right: '0',
    bottom: '0',
    left: 'auto',
    width: 'auto',
    height: '100vh',
    zIndex: '2147483647',
    pointerEvents: 'none',
    overflow: 'visible',
  });

  document.body.appendChild(hostEl);

  const shadowRoot = hostEl.attachShadow({ mode: 'open' });

  // Inject the compiled Tailwind CSS into the shadow root so that all
  // Sentiency components have access to utility classes without polluting
  // the host page's styles.
  try {
    const cssUrl = chrome.runtime.getURL('content.css');
    const linkEl = document.createElement('link');
    linkEl.rel = 'stylesheet';
    linkEl.href = cssUrl;
    shadowRoot.appendChild(linkEl);
  } catch (_) {
    // No-op in test environments where chrome.runtime is unavailable.
  }

  return shadowRoot;
}
