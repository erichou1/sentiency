import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './popup.css';

// ── Severity config ──────────────────────────────────────────────────────────

const SEV = {
  CRITICAL: { hex: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)' },
  HIGH:     { hex: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)' },
  MEDIUM:   { hex: '#eab308', bg: 'rgba(234,179,8,0.12)',  border: 'rgba(234,179,8,0.3)' },
  LOW:      { hex: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)' },
};

// ── SVG Icons ────────────────────────────────────────────────────────────────

function ShieldIcon({ size = 22, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function ZapIcon({ size = 13, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function ChevronDown({ size = 12, open = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function CheckIcon({ size = 12, color = '#4ade80' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XCircle({ size = 12, color = '#f87171' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}

// ── Toggle switch ────────────────────────────────────────────────────────────

function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: '36px',
        height: '20px',
        borderRadius: '10px',
        background: checked ? '#3b82f6' : '#1e293b',
        border: `1px solid ${checked ? '#3b82f6' : 'rgba(255,255,255,0.12)'}`,
        position: 'relative',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute',
        top: '2px',
        left: checked ? '18px' : '2px',
        width: '14px',
        height: '14px',
        borderRadius: '50%',
        background: '#fff',
        transition: 'left 0.2s ease',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }} />
    </div>
  );
}

// ── Severity dot ─────────────────────────────────────────────────────────────

function SevDot({ severity, size = 8 }) {
  const cfg = SEV[severity] ?? SEV.LOW;
  return (
    <span style={{
      display: 'inline-block',
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      background: cfg.hex,
      boxShadow: `0 0 5px ${cfg.hex}88`,
      flexShrink: 0,
    }} />
  );
}

// ── Utility ──────────────────────────────────────────────────────────────────

function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  if (diff < 60000) return `${Math.round(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.round(diff / 60000)}m ago`;
  return `${Math.round(diff / 3600000)}h ago`;
}

function highestSeverity(threats) {
  const order = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  for (const sev of order) {
    if (threats.some(t => t.severity === sev)) return sev;
  }
  return null;
}

// ── Threat row ───────────────────────────────────────────────────────────────

function ThreatRow({ threat, expanded, onToggle }) {
  const cfg = SEV[threat.severity] ?? SEV.LOW;
  const path = (threat.taxonomyPath ?? []).join(' › ');

  return (
    <div style={{
      borderRadius: '7px',
      border: `1px solid ${expanded ? cfg.border : 'rgba(255,255,255,0.07)'}`,
      background: expanded ? cfg.bg : 'rgba(255,255,255,0.03)',
      marginBottom: '6px',
      overflow: 'hidden',
      transition: 'all 0.15s ease',
    }}>
      {/* Row header */}
      <div
        onClick={onToggle}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 10px',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <SevDot severity={threat.severity} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: '11px',
            fontWeight: '600',
            color: '#e2e8f0',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {threat.attackClass ?? 'Unknown'}
          </div>
          <div style={{
            fontSize: '10px',
            color: '#64748b',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            marginTop: '1px',
          }}>
            {(threat.technique ?? '').length > 36
              ? threat.technique.slice(0, 36) + '\u2026'
              : threat.technique}
          </div>
        </div>
        <div style={{ fontSize: '10px', color: '#475569', flexShrink: 0 }}>
          {timeAgo(threat.timestamp)}
        </div>
        <span style={{ color: '#475569' }}><ChevronDown size={11} open={expanded} /></span>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{
          padding: '0 10px 10px',
          borderTop: `1px solid ${cfg.border}`,
          marginTop: '0',
        }}>
          {path && (
            <div style={{ marginTop: '8px', marginBottom: '6px' }}>
              <div style={{ fontSize: '9px', color: '#475569', letterSpacing: '0.1em', fontWeight: '600', marginBottom: '4px' }}>TAXONOMY</div>
              <div style={{ fontSize: '10px', color: cfg.hex, lineHeight: '1.5' }}>{path}</div>
            </div>
          )}
          {threat.intent && (
            <div>
              <div style={{ fontSize: '9px', color: '#475569', letterSpacing: '0.1em', fontWeight: '600', marginBottom: '4px' }}>INTENT</div>
              <div style={{ fontSize: '10px', color: '#94a3b8', lineHeight: '1.5' }}>{threat.intent}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Popup component ─────────────────────────────────────────────────────

function Popup() {
  const [threats, setThreats] = useState([]);
  const [engines, setEngines] = useState({
    domScanner: true,
    clipboard: true,
    sessionMonitor: true,
  });
  const [apiKeyConfigured, setApiKeyConfigured] = useState(false);
  const [expandedThreat, setExpandedThreat] = useState(null);
  const [sessionStatus, setSessionStatus] = useState('safe');
  const [clearing, setClearing] = useState(false);

  // Load data from chrome.storage
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage) return;

    chrome.storage.local.get(['threats', 'engines', 'sessionStatus'], (result) => {
      if (result.threats) setThreats(result.threats.slice(-10).reverse());
      if (result.engines) setEngines(prev => ({ ...prev, ...result.engines }));
      if (result.sessionStatus) setSessionStatus(result.sessionStatus);
    });

    chrome.storage.sync.get(['geminiApiKey'], (result) => {
      setApiKeyConfigured(!!result.geminiApiKey && result.geminiApiKey.length > 10);
    });
  }, []);

  const saveEngines = (updated) => {
    setEngines(updated);
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ engines: updated });
    }
  };

  const handleClearAll = () => {
    if (!window.confirm('Clear all stored threat data?')) return;
    setClearing(true);
    setThreats([]);
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.remove(['threats', 'sessionStatus'], () => {
        setClearing(false);
        setSessionStatus('safe');
      });
    } else {
      setTimeout(() => setClearing(false), 400);
    }
  };

  const openSettings = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.openOptionsPage();
    }
  };

  const topSeverity = highestSeverity(threats);
  const topCfg = topSeverity ? SEV[topSeverity] : null;

  const sessionStatusCfg = {
    safe:        { label: 'Session Safe',     color: '#4ade80', dot: '#4ade80' },
    warning:     { label: 'Warning',          color: '#facc15', dot: '#facc15' },
    compromised: { label: 'Compromised',      color: '#f87171', dot: '#f87171' },
  }[sessionStatus] ?? { label: 'Safe', color: '#4ade80', dot: '#4ade80' };

  const ENGINES = [
    {
      key: 'domScanner',
      label: 'DOM Scanner',
      desc: 'Scans page content and input fields for injections',
      icon: <ZapIcon size={12} />,
    },
    {
      key: 'clipboard',
      label: 'Clipboard Interceptor',
      desc: 'Monitors clipboard for malicious payloads',
      icon: <ZapIcon size={12} />,
    },
    {
      key: 'sessionMonitor',
      label: 'Session Monitor',
      desc: 'Tracks multi-turn conversation patterns',
      icon: <ZapIcon size={12} />,
    },
  ];

  return (
    <div style={{
      width: '384px',
      minHeight: '500px',
      background: '#020617',
      color: '#fff',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      display: 'flex',
      flexDirection: 'column',
    }}>

      {/* ── Header ── */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <ShieldIcon size={24} color="#3b82f6" />
          <div>
            <div style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '0.1em', color: '#fff' }}>SENTIENCY</div>
            <div style={{ fontSize: '10px', color: '#475569', letterSpacing: '0.06em', marginTop: '1px' }}>Prompt Injection Shield</div>
          </div>
        </div>
        {/* Gradient divider */}
        <div style={{ height: '1px', background: 'linear-gradient(90deg, #3b82f6, #a855f7, transparent)', marginBottom: '0' }} />
      </div>

      {/* ── Status card ── */}
      <div style={{ padding: '12px 16px' }}>
        <div style={{
          background: '#0f172a',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.08)',
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          {/* Threat count */}
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <div style={{
              fontSize: '28px',
              fontWeight: '700',
              color: topSeverity ? topCfg.hex : '#e2e8f0',
              lineHeight: 1,
            }}>
              {threats.length}
            </div>
            <div style={{ fontSize: '9px', color: '#475569', letterSpacing: '0.1em', marginTop: '2px' }}>THREATS</div>
          </div>

          <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.07)', flexShrink: 0 }} />

          {/* Highest severity */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', color: '#475569', letterSpacing: '0.08em', marginBottom: '5px' }}>HIGHEST SEVERITY</div>
            {topSeverity ? (
              <span style={{
                padding: '2px 10px',
                borderRadius: '4px',
                background: topCfg.bg,
                border: `1px solid ${topCfg.border}`,
                color: topCfg.hex,
                fontSize: '11px',
                fontWeight: '700',
                letterSpacing: '0.08em',
              }}>
                {topSeverity}
              </span>
            ) : (
              <span style={{ fontSize: '11px', color: '#334155' }}>—</span>
            )}
          </div>

          <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.07)', flexShrink: 0 }} />

          {/* Session status */}
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: '10px', color: '#475569', letterSpacing: '0.08em', marginBottom: '5px' }}>SESSION</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', justifyContent: 'flex-end' }}>
              <span style={{
                width: '7px', height: '7px', borderRadius: '50%',
                background: sessionStatusCfg.dot,
                boxShadow: `0 0 5px ${sessionStatusCfg.dot}88`,
              }} />
              <span style={{ fontSize: '11px', fontWeight: '600', color: sessionStatusCfg.color }}>
                {sessionStatusCfg.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Engine toggles ── */}
      <div style={{ padding: '0 16px 12px' }}>
        <div style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.1em', color: '#475569', marginBottom: '8px' }}>
          DETECTION ENGINES
        </div>
        <div style={{
          background: '#0f172a',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.07)',
          overflow: 'hidden',
        }}>
          {ENGINES.map((eng, i) => (
            <div
              key={eng.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderBottom: i < ENGINES.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
              }}
            >
              {/* Status dot */}
              <span style={{
                width: '6px', height: '6px', borderRadius: '50%',
                background: engines[eng.key] ? '#4ade80' : '#334155',
                boxShadow: engines[eng.key] ? '0 0 4px #4ade8088' : 'none',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: '500', color: '#e2e8f0' }}>{eng.label}</div>
                <div style={{ fontSize: '10px', color: '#475569', marginTop: '1px' }}>{eng.desc}</div>
              </div>
              <Toggle
                checked={engines[eng.key]}
                onChange={(val) => saveEngines({ ...engines, [eng.key]: val })}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Threat log ── */}
      <div style={{ padding: '0 16px', flex: 1 }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.1em', color: '#475569' }}>
            THREAT LOG
          </div>
          <div style={{ fontSize: '10px', color: '#334155' }}>Last {Math.min(threats.length, 10)}</div>
        </div>

        {threats.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '20px',
            background: '#0f172a',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <ShieldIcon size={24} color="#1e3a5f" />
            <div style={{ fontSize: '12px', color: '#334155', marginTop: '8px' }}>No threats detected</div>
          </div>
        ) : (
          <div style={{ maxHeight: '180px', overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
            {threats.slice(0, 10).map((threat, i) => (
              <ThreatRow
                key={threat.id ?? i}
                threat={threat}
                expanded={expandedThreat === i}
                onToggle={() => setExpandedThreat(expandedThreat === i ? null : i)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '12px',
      }}>
        {/* Clear all */}
        <button
          onClick={handleClearAll}
          disabled={clearing || threats.length === 0}
          style={{
            padding: '5px 12px',
            borderRadius: '6px',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.1)',
            color: threats.length === 0 ? '#334155' : '#94a3b8',
            fontSize: '11px',
            cursor: threats.length === 0 ? 'default' : 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => { if (threats.length > 0) { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; e.currentTarget.style.color = '#fca5a5'; } }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = threats.length === 0 ? '#334155' : '#94a3b8'; }}
        >
          {clearing ? 'Clearing…' : 'Clear All'}
        </button>

        {/* Center: Settings link */}
        <button
          onClick={openSettings}
          style={{
            background: 'none',
            border: 'none',
            color: '#475569',
            fontSize: '11px',
            cursor: 'pointer',
            letterSpacing: '0.04em',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#94a3b8'; }}
          onMouseLeave={e => { e.currentTarget.style.color = '#475569'; }}
        >
          Settings
        </button>

        {/* API key status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {apiKeyConfigured
            ? <><CheckIcon size={11} color="#4ade80" /><span style={{ fontSize: '10px', color: '#4ade80' }}>API Key</span></>
            : <><XCircle size={11} color="#f87171" /><span style={{ fontSize: '10px', color: '#f87171' }}>No API Key</span></>
          }
        </div>
      </div>

    </div>
  );
}

// ── Mount ────────────────────────────────────────────────────────────────────

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Popup />);

export default Popup;
