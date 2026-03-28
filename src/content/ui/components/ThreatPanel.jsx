import React, { useState, useEffect, useRef } from 'react';
import { SessionHealthIndicator, getSessionHealthColor } from './SessionHealthBar.jsx';

// ── Severity config ───────────────────────────────────────────────────────────

const SEVERITY_CONFIG = {
  CRITICAL: { hex: '#ef4444', label: 'CRITICAL' },
  HIGH:     { hex: '#f97316', label: 'HIGH' },
  MEDIUM:   { hex: '#eab308', label: 'MEDIUM' },
  LOW:      { hex: '#3b82f6', label: 'LOW' },
};

// ── Icon components ───────────────────────────────────────────────────────────

function ShieldIcon({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function ClockIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function XIcon({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function CheckCircleIcon({ size = 32, color = '#22c55e' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

// ── ThreatPanel (full sidebar) ────────────────────────────────────────────────

/**
 * ThreatPanel — persistent right-side sidebar inspired by Superhuman Go.
 *
 * Layout:
 *   [side panel 360px (slides in)] | [icon strip 48px (always visible)]
 *
 * @param {{ threat: object|null, onDismiss: () => void, onRemediate: (action: string, threat: object) => void }} props
 */
export function ThreatPanel({ threat: initialThreat, onDismiss, onRemediate }) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeThreat, setActiveThreat] = useState(initialThreat ?? null);
  const [activeAction, setActiveAction] = useState(null);
  const [threatCount, setThreatCount] = useState(initialThreat ? 1 : 0);
  const [recentThreats, setRecentThreats] = useState(initialThreat ? [initialThreat] : []);
  const prevThreatRef = useRef(initialThreat);

  // When threat prop changes to non-null, auto-open panel and store it
  useEffect(() => {
    if (initialThreat && initialThreat !== prevThreatRef.current) {
      prevThreatRef.current = initialThreat;
      setActiveThreat(initialThreat);
      setPanelOpen(true);
      setActiveAction(null);
      setThreatCount(c => c + 1);
      setRecentThreats(prev => [initialThreat, ...prev].slice(0, 10));
    }
  }, [initialThreat]);

  const togglePanel = () => setPanelOpen(open => !open);

  const handleDismiss = () => {
    setPanelOpen(false);
    onDismiss?.();
  };

  const handleAction = (action) => {
    setActiveAction(action);
    onRemediate?.(action, activeThreat);
  };

  const handleViewAll = () => {
    document.dispatchEvent(new CustomEvent('sentiency-open-threat-log'));
  };

  // Computed values from active threat
  const sevCfg = activeThreat
    ? (SEVERITY_CONFIG[activeThreat.severity] ?? SEVERITY_CONFIG.LOW)
    : null;
  const confidence = activeThreat ? Math.round((activeThreat.confidence ?? 0) * 100) : 0;
  const taxonomyPath = activeThreat?.taxonomyPath ?? [];
  const attackClass = activeThreat?.attackClass ?? 'Unknown';
  const technique = activeThreat?.technique ?? '';
  const originalText = activeThreat?.originalText ?? activeThreat?.text ?? '';
  const decodedText = activeThreat?.decodedText ?? '';
  const intent = activeThreat?.intent ?? '';
  const showDecoded = decodedText && decodedText !== originalText;
  const truncated = originalText.length > 200
    ? originalText.slice(0, 200) + '\u2026'
    : originalText;

  // ── Styles ──────────────────────────────────────────────────────────────────

  const BG = '#111827';
  const BORDER = '#1f2937';

  const s = {
    // Outer wrapper: fixed right edge, full height, flex row
    outerWrapper: {
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'stretch',
      zIndex: 2147483647,
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      pointerEvents: 'none',
    },

    // Sliding side panel (360px)
    sidePanel: {
      width: '360px',
      background: BG,
      borderLeft: `1px solid ${BORDER}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      pointerEvents: 'auto',
      transform: panelOpen ? 'translateX(0)' : 'translateX(100%)',
      opacity: panelOpen ? 1 : 0,
      transition: 'transform 0.3s cubic-bezier(0.22,1,0.36,1), opacity 0.2s ease',
      overflow: 'hidden',
    },

    // Always-visible icon strip (48px)
    iconStrip: {
      width: '48px',
      background: BG,
      borderLeft: `1px solid ${BORDER}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: '16px',
      paddingBottom: '16px',
      gap: '8px',
      pointerEvents: 'auto',
      flexShrink: 0,
    },

    stripBtn: (active) => ({
      width: '36px',
      height: '36px',
      borderRadius: '10px',
      background: active ? 'rgba(139,92,246,0.2)' : 'transparent',
      border: active ? '1px solid rgba(139,92,246,0.4)' : '1px solid transparent',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      padding: 0,
    }),

    // Threat count badge on icon strip
    countBadge: {
      minWidth: '18px',
      height: '18px',
      borderRadius: '9px',
      background: '#ef4444',
      color: '#fff',
      fontSize: '10px',
      fontWeight: '700',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 4px',
      marginTop: 'auto',
      marginBottom: '8px',
    },

    // Panel header
    panelHeader: {
      padding: '16px',
      borderBottom: `1px solid ${BORDER}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
    },

    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },

    panelTitle: {
      fontSize: '12px',
      fontWeight: '800',
      letterSpacing: '0.14em',
      color: '#ffffff',
    },

    panelSubtitle: {
      fontSize: '10px',
      color: '#6b7280',
      letterSpacing: '0.06em',
      marginTop: '2px',
    },

    closeBtn: {
      width: '28px',
      height: '28px',
      borderRadius: '7px',
      background: 'rgba(255,255,255,0.06)',
      border: '1px solid rgba(255,255,255,0.1)',
      color: '#9ca3af',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 0,
      transition: 'all 0.15s ease',
    },

    // Gradient divider below header when threat active
    gradientDivider: (color) => ({
      height: '1px',
      background: `linear-gradient(90deg, ${color ?? '#a855f7'}, #a855f7, transparent)`,
      flexShrink: 0,
    }),

    // Scrollable content
    scrollArea: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px',
      scrollbarWidth: 'thin',
      scrollbarColor: '#374151 transparent',
    },

    sectionLabel: {
      fontSize: '10px',
      fontWeight: '600',
      letterSpacing: '0.1em',
      color: '#6b7280',
      marginBottom: '6px',
    },

    severityPill: (color) => ({
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: '100px',
      background: color + '22',
      border: `1px solid ${color}55`,
      color: color,
      fontSize: '11px',
      fontWeight: '700',
      letterSpacing: '0.1em',
    }),

    attackStack: {
      display: 'flex',
      flexDirection: 'column',
      gap: '3px',
      marginBottom: '14px',
    },

    attackClass: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#f3f4f6',
    },

    attackTechnique: {
      fontSize: '11px',
      color: '#9ca3af',
    },

    infoBox: {
      padding: '10px 12px',
      background: 'rgba(255,255,255,0.04)',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.07)',
      marginBottom: '12px',
    },

    monoBox: (tint) => ({
      background: tint ? 'rgba(168,85,247,0.08)' : '#030712',
      border: `1px solid ${tint ? 'rgba(168,85,247,0.25)' : 'rgba(255,255,255,0.08)'}`,
      borderRadius: '6px',
      padding: '10px 12px',
      fontFamily: '"SF Mono","Fira Code","Cascadia Code",monospace',
      fontSize: '11px',
      color: tint ? '#c084fc' : '#9ca3af',
      lineHeight: '1.6',
      wordBreak: 'break-all',
      maxHeight: '96px',
      overflowY: 'auto',
      marginBottom: '12px',
    }),

    taxonomyRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px',
      marginBottom: '14px',
    },

    taxPill: (last, color) => ({
      padding: '2px 8px',
      borderRadius: '100px',
      background: last ? color + '18' : 'rgba(255,255,255,0.06)',
      border: `1px solid ${last ? color + '40' : 'rgba(255,255,255,0.1)'}`,
      color: last ? color : '#9ca3af',
      fontSize: '10px',
      fontWeight: last ? '600' : '400',
      whiteSpace: 'nowrap',
    }),

    actionBtn: (id, color) => ({
      flex: 1,
      padding: '8px 4px',
      borderRadius: '100px',
      background: activeAction === id ? color + '22' : 'rgba(255,255,255,0.05)',
      border: `1px solid ${activeAction === id ? color + '55' : 'rgba(255,255,255,0.1)'}`,
      color: activeAction === id ? color : '#9ca3af',
      fontSize: '11px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      letterSpacing: '0.02em',
    }),

    // No-threat "safe" state
    safeWrapper: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      gap: '12px',
    },

    safeTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#f3f4f6',
      textAlign: 'center',
    },

    safeSubtitle: {
      fontSize: '11px',
      color: '#6b7280',
      textAlign: 'center',
      lineHeight: '1.5',
    },

    historyItem: {
      padding: '10px 12px',
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.07)',
      marginBottom: '8px',
      cursor: 'pointer',
    },
  };

  // ── Panel footer actions ───────────────────────────────────────────────────

  const actionButtons = [
    { id: 'remove',    label: 'Remove Injection', color: sevCfg?.hex ?? '#ef4444' },
    { id: 'highlight', label: 'Highlight',         color: '#eab308' },
    { id: 'block',     label: 'Block',             color: '#ef4444' },
  ];

  // ── Panel header shield color ─────────────────────────────────────────────

  const headerShieldColor = activeThreat ? sevCfg.hex : '#22c55e';

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={s.outerWrapper}>

      {/* ── Sliding side panel ── */}
      <div style={s.sidePanel}>

        {/* Header */}
        <div style={s.panelHeader}>
          <div style={s.headerLeft}>
            <ShieldIcon size={18} color={headerShieldColor} />
            <div>
              <div style={s.panelTitle}>SENTIENCY</div>
              <div style={s.panelSubtitle}>Prompt Shield Active</div>
            </div>
          </div>
          <button
            style={s.closeBtn}
            onClick={handleDismiss}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.color = '#9ca3af';
            }}
          >
            <XIcon />
          </button>
        </div>

        {/* Gradient border divider (severity color → purple) */}
        {activeThreat && <div style={s.gradientDivider(sevCfg.hex)} />}

        {/* Content */}
        {activeThreat ? (
          <div style={s.scrollArea}>

            {/* Severity pill */}
            <div style={{ marginBottom: '12px' }}>
              <span style={s.severityPill(sevCfg.hex)}>{sevCfg.label}</span>
            </div>

            {/* Attack class + technique stacked */}
            <div style={s.attackStack}>
              <div style={s.attackClass}>{attackClass}</div>
              {technique && <div style={s.attackTechnique}>{technique}</div>}
            </div>

            {/* Confidence with progress bar */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={s.sectionLabel}>CONFIDENCE</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#f3f4f6' }}>{confidence}%</span>
              </div>
              <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${confidence}%`,
                  borderRadius: '3px',
                  background: `linear-gradient(90deg, #6366f1, ${sevCfg.hex})`,
                  transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                }} />
              </div>
            </div>

            {/* Intent */}
            {intent && (
              <div style={s.infoBox}>
                <div style={s.sectionLabel}>INTENT</div>
                <div style={{ fontSize: '12px', color: '#d1d5db', lineHeight: '1.6', fontStyle: 'italic' }}>{intent}</div>
              </div>
            )}

            {/* Original text */}
            <div>
              <div style={s.sectionLabel}>INJECTION TEXT</div>
              <div style={s.monoBox(false)}>
                {truncated || <em style={{ color: '#4b5563' }}>No text captured</em>}
              </div>
            </div>

            {/* Decoded text */}
            {showDecoded && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={s.sectionLabel}>DECODED</span>
                  <span style={{
                    padding: '1px 6px',
                    borderRadius: '3px',
                    background: 'rgba(168,85,247,0.15)',
                    border: '1px solid rgba(168,85,247,0.3)',
                    color: '#c084fc',
                    fontSize: '9px',
                    fontWeight: '700',
                    letterSpacing: '0.08em',
                  }}>OBFUSCATED</span>
                </div>
                <div style={s.monoBox(true)}>
                  {decodedText.length > 200 ? decodedText.slice(0, 200) + '\u2026' : decodedText}
                </div>
              </div>
            )}

            {/* Taxonomy path as compact pills */}
            {taxonomyPath.length > 0 && (
              <div style={{ marginBottom: '14px' }}>
                <div style={s.sectionLabel}>TAXONOMY PATH</div>
                <div style={s.taxonomyRow}>
                  {taxonomyPath.map((node, i) => (
                    <span key={i} style={s.taxPill(i === taxonomyPath.length - 1, sevCfg.hex)}>
                      {node}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
              {actionButtons.map(btn => (
                <button
                  key={btn.id}
                  style={s.actionBtn(btn.id, btn.color)}
                  onClick={() => handleAction(btn.id)}
                  onMouseEnter={e => {
                    if (activeAction !== btn.id) {
                      e.currentTarget.style.background = btn.color + '15';
                      e.currentTarget.style.borderColor = btn.color + '40';
                      e.currentTarget.style.color = btn.color;
                    }
                  }}
                  onMouseLeave={e => {
                    if (activeAction !== btn.id) {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                      e.currentTarget.style.color = '#9ca3af';
                    }
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* View all */}
            <button
              onClick={handleViewAll}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '8px',
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#6b7280',
                fontSize: '11px',
                fontWeight: '500',
                cursor: 'pointer',
                letterSpacing: '0.04em',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.color = '#9ca3af';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#6b7280';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
              }}
            >
              View All Threats
            </button>

          </div>
        ) : (
          /* ── No active threat: session safe state ── */
          <div style={s.safeWrapper}>
            <CheckCircleIcon size={40} color="#22c55e" />
            <div style={s.safeTitle}>Session is protected</div>
            <div style={s.safeSubtitle}>No prompt injection threats detected in this session.</div>

            {/* Recent threats history */}
            {recentThreats.length > 0 && (
              <div style={{ width: '100%', marginTop: '8px' }}>
                <div style={{ ...s.sectionLabel, marginBottom: '8px' }}>RECENT THREATS</div>
                {recentThreats.slice(0, 3).map((t, i) => {
                  const tSev = SEVERITY_CONFIG[t.severity] ?? SEVERITY_CONFIG.LOW;
                  return (
                    <div
                      key={t.id ?? i}
                      style={s.historyItem}
                      onClick={() => { setActiveThreat(t); setActiveAction(null); }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          width: '6px', height: '6px', borderRadius: '50%',
                          background: tSev.hex, flexShrink: 0,
                        }} />
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#e5e7eb' }}>
                          {t.attackClass ?? 'Unknown'}
                        </span>
                        <span style={{ fontSize: '10px', color: '#6b7280', marginLeft: 'auto' }}>
                          {tSev.label}
                        </span>
                      </div>
                      {t.technique && (
                        <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '3px', paddingLeft: '14px' }}>
                          {t.technique}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Always-visible icon strip ── */}
      <div style={s.iconStrip}>

        {/* Shield / toggle button */}
        <button
          style={s.stripBtn(panelOpen)}
          onClick={togglePanel}
          title={panelOpen ? 'Close Sentiency panel' : 'Open Sentiency panel'}
          onMouseEnter={e => {
            if (!panelOpen) e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
          }}
          onMouseLeave={e => {
            if (!panelOpen) e.currentTarget.style.background = 'transparent';
          }}
        >
          <SessionHealthIndicator size={20} />
        </button>

        {/* History button */}
        <button
          style={s.stripBtn(false)}
          onClick={handleViewAll}
          title="View threat history"
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          <ClockIcon size={18} color="#6b7280" />
        </button>

        {/* Threat count badge */}
        {threatCount > 0 && (
          <div style={s.countBadge}>
            {threatCount > 99 ? '99+' : threatCount}
          </div>
        )}
      </div>

    </div>
  );
}

export default ThreatPanel;
