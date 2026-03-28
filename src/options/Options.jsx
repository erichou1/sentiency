import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './options.css';

// ── Icons ────────────────────────────────────────────────────────────────────

function ShieldIcon({ size = 28, color = '#3b82f6' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function EyeIcon({ size = 14, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ size = 14, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function CheckIcon({ size = 13, color = '#4ade80' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XIcon({ size = 13, color = '#f87171' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function DownloadIcon({ size = 13, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function TrashIcon({ size = 13, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

// ── Toggle switch ────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, disabled = false }) {
  return (
    <div
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: '40px',
        height: '22px',
        borderRadius: '11px',
        background: checked ? '#3b82f6' : '#1e293b',
        border: `1px solid ${checked ? '#3b82f6' : 'rgba(255,255,255,0.12)'}`,
        position: 'relative',
        cursor: disabled ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <div style={{
        position: 'absolute',
        top: '3px',
        left: checked ? '20px' : '3px',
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

// ── Section wrapper ──────────────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div style={{
        fontSize: '11px',
        fontWeight: '700',
        letterSpacing: '0.12em',
        color: '#475569',
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        {title}
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
      </div>
      <div style={{
        background: '#0f172a',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.08)',
        overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  );
}

// ── Main Options component ───────────────────────────────────────────────────

function Options() {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState(null); // null | 'testing' | 'valid' | 'invalid'
  const [remediationMode, setRemediationMode] = useState('highlight');
  const [engines, setEngines] = useState({
    domScanner: true,
    clipboard: true,
    sessionMonitor: true,
  });
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);
  const [saved, setSaved] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);

  // Load settings
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage) return;

    chrome.storage.sync.get(['geminiApiKey', 'remediationMode', 'confidenceThreshold'], (result) => {
      if (result.geminiApiKey) setApiKey(result.geminiApiKey);
      if (result.remediationMode) setRemediationMode(result.remediationMode);
      if (result.confidenceThreshold != null) setConfidenceThreshold(result.confidenceThreshold);
    });

    chrome.storage.local.get(['engines'], (result) => {
      if (result.engines) setEngines(prev => ({ ...prev, ...result.engines }));
    });
  }, []);

  const saveAll = () => {
    if (typeof chrome === 'undefined' || !chrome.storage) return;
    chrome.storage.sync.set({ geminiApiKey: apiKey, remediationMode, confidenceThreshold });
    chrome.storage.local.set({ engines });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const testApiKey = async () => {
    if (!apiKey.trim()) return;
    setKeyStatus('testing');
    try {
      // Minimal Gemini API probe — just checks the key format + endpoint reachability
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey.trim()}`,
        { signal: AbortSignal.timeout(6000) }
      );
      setKeyStatus(res.ok ? 'valid' : 'invalid');
    } catch {
      setKeyStatus('invalid');
    }
  };

  const exportThreats = () => {
    if (typeof chrome === 'undefined' || !chrome.storage) return;
    chrome.storage.local.get(['threats'], (result) => {
      const blob = new Blob(
        [JSON.stringify(result.threats ?? [], null, 2)],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentiency-threats-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const clearAllData = () => {
    if (!clearConfirm) { setClearConfirm(true); return; }
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.clear();
      chrome.storage.sync.remove(['geminiApiKey', 'remediationMode', 'confidenceThreshold']);
    }
    setApiKey('');
    setKeyStatus(null);
    setRemediationMode('highlight');
    setConfidenceThreshold(0.7);
    setEngines({ domScanner: true, clipboard: true, sessionMonitor: true });
    setClearConfirm(false);
  };

  const REMEDIATION_OPTIONS = [
    {
      id: 'remove',
      label: 'Surgical Remove',
      desc: 'Strips the injection text from the field, leaving legitimate content intact.',
    },
    {
      id: 'highlight',
      label: 'Highlight',
      desc: 'Outlines the injection text with a warning color so you can review it.',
    },
    {
      id: 'block',
      label: 'Block',
      desc: 'Prevents the field content from being submitted entirely.',
    },
  ];

  const ENGINE_LIST = [
    { key: 'domScanner',      label: 'DOM Scanner',            desc: 'Scans page DOM and input fields for injections' },
    { key: 'clipboard',       label: 'Clipboard Interceptor',  desc: 'Monitors paste events for malicious payloads' },
    { key: 'sessionMonitor',  label: 'Session Monitor',        desc: 'Tracks multi-turn attacks and crescendo patterns' },
  ];

  const keyStatusEl = () => {
    if (keyStatus === 'testing') return <span style={{ fontSize: '11px', color: '#60a5fa' }}>Testing…</span>;
    if (keyStatus === 'valid')   return <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#4ade80' }}><CheckIcon />Valid</span>;
    if (keyStatus === 'invalid') return <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#f87171' }}><XIcon />Invalid</span>;
    if (apiKey.length > 10)      return <span style={{ fontSize: '11px', color: '#64748b' }}>Configured</span>;
    return <span style={{ fontSize: '11px', color: '#334155' }}>Not configured</span>;
  };

  return (
    <div style={{
      minWidth: '600px',
      minHeight: '100vh',
      background: '#020617',
      color: '#fff',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      padding: '0',
    }}>
      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 32px 48px' }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
            <ShieldIcon size={32} color="#3b82f6" />
            <div>
              <div style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '0.08em', color: '#fff' }}>SENTIENCY</div>
              <div style={{ fontSize: '12px', color: '#475569', letterSpacing: '0.04em', marginTop: '2px' }}>Prompt Injection Shield — Settings</div>
            </div>
            {saved && (
              <span style={{
                marginLeft: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 12px',
                borderRadius: '6px',
                background: 'rgba(74,222,128,0.1)',
                border: '1px solid rgba(74,222,128,0.3)',
                color: '#4ade80',
                fontSize: '11px',
                fontWeight: '600',
              }}>
                <CheckIcon size={11} color="#4ade80" /> Saved
              </span>
            )}
          </div>
          <div style={{ height: '1px', background: 'linear-gradient(90deg, #3b82f6, #a855f7, transparent)' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 32px' }}>

          {/* ── Left column ── */}
          <div>

            {/* API Configuration */}
            <Section title="API CONFIGURATION">
              <div style={{ padding: '16px' }}>
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '6px' }}>Gemini API Key</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      background: '#020617',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '7px',
                      overflow: 'hidden',
                    }}>
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={apiKey}
                        onChange={e => { setApiKey(e.target.value); setKeyStatus(null); }}
                        placeholder="AIza…"
                        style={{
                          flex: 1,
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          color: '#e2e8f0',
                          fontSize: '12px',
                          padding: '8px 10px',
                          fontFamily: 'monospace',
                        }}
                      />
                      <button
                        onClick={() => setShowKey(v => !v)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#475569',
                          cursor: 'pointer',
                          padding: '0 10px',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {showKey ? <EyeOffIcon size={14} color="#64748b" /> : <EyeIcon size={14} color="#64748b" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                  <button
                    onClick={testApiKey}
                    disabled={!apiKey.trim() || keyStatus === 'testing'}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '6px',
                      background: 'rgba(59,130,246,0.12)',
                      border: '1px solid rgba(59,130,246,0.3)',
                      color: '#60a5fa',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: !apiKey.trim() || keyStatus === 'testing' ? 'default' : 'pointer',
                      opacity: !apiKey.trim() ? 0.5 : 1,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    Test Key
                  </button>
                  <div>{keyStatusEl()}</div>
                </div>

                <div style={{ marginTop: '10px', fontSize: '10px', color: '#334155', lineHeight: '1.5' }}>
                  Used for AI-assisted injection analysis. Your key is stored locally and never transmitted to Sentiency servers.
                </div>
              </div>
            </Section>

            {/* Remediation Mode */}
            <Section title="REMEDIATION MODE">
              <div>
                {REMEDIATION_OPTIONS.map((opt, i) => (
                  <label
                    key={opt.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '12px 16px',
                      cursor: 'pointer',
                      borderBottom: i < REMEDIATION_OPTIONS.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                      background: remediationMode === opt.id ? 'rgba(59,130,246,0.06)' : 'transparent',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    {/* Radio circle */}
                    <div style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: `2px solid ${remediationMode === opt.id ? '#3b82f6' : 'rgba(255,255,255,0.2)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '1px',
                      transition: 'border-color 0.15s ease',
                    }}>
                      {remediationMode === opt.id && (
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }} />
                      )}
                    </div>
                    <div style={{ flex: 1 }} onClick={() => setRemediationMode(opt.id)}>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: remediationMode === opt.id ? '#e2e8f0' : '#94a3b8', marginBottom: '3px' }}>
                        {opt.label}
                      </div>
                      <div style={{ fontSize: '10px', color: '#475569', lineHeight: '1.5' }}>{opt.desc}</div>
                    </div>
                    <input type="radio" name="remediation" value={opt.id} checked={remediationMode === opt.id} onChange={() => setRemediationMode(opt.id)} style={{ display: 'none' }} />
                  </label>
                ))}
              </div>
            </Section>

          </div>

          {/* ── Right column ── */}
          <div>

            {/* Engine Controls */}
            <Section title="DETECTION ENGINES">
              <div>
                {ENGINE_LIST.map((eng, i) => (
                  <div
                    key={eng.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderBottom: i < ENGINE_LIST.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: '#e2e8f0', marginBottom: '2px' }}>{eng.label}</div>
                      <div style={{ fontSize: '10px', color: '#475569' }}>{eng.desc}</div>
                    </div>
                    <Toggle
                      checked={engines[eng.key]}
                      onChange={(val) => setEngines(prev => ({ ...prev, [eng.key]: val }))}
                    />
                  </div>
                ))}
              </div>
            </Section>

            {/* Analysis Settings */}
            <Section title="ANALYSIS SETTINGS">
              <div style={{ padding: '16px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: '#e2e8f0' }}>Confidence Threshold</div>
                      <div style={{ fontSize: '10px', color: '#475569', marginTop: '2px' }}>Minimum confidence to flag a threat</div>
                    </div>
                    <span style={{
                      padding: '2px 10px',
                      borderRadius: '4px',
                      background: 'rgba(59,130,246,0.12)',
                      border: '1px solid rgba(59,130,246,0.25)',
                      color: '#60a5fa',
                      fontSize: '12px',
                      fontWeight: '700',
                      fontVariantNumeric: 'tabular-nums',
                    }}>
                      {Math.round(confidenceThreshold * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="0.9"
                    step="0.05"
                    value={confidenceThreshold}
                    onChange={e => setConfidenceThreshold(parseFloat(e.target.value))}
                    style={{
                      width: '100%',
                      accentColor: '#3b82f6',
                      cursor: 'pointer',
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                    <span style={{ fontSize: '9px', color: '#334155' }}>50% (permissive)</span>
                    <span style={{ fontSize: '9px', color: '#334155' }}>90% (strict)</span>
                  </div>
                </div>
              </div>
            </Section>

            {/* Data Management */}
            <Section title="DATA MANAGEMENT">
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  onClick={exportThreats}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    padding: '8px 16px',
                    borderRadius: '7px',
                    background: 'rgba(59,130,246,0.08)',
                    border: '1px solid rgba(59,130,246,0.25)',
                    color: '#60a5fa',
                    fontSize: '12px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    width: '100%',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.08)'; }}
                >
                  <DownloadIcon size={13} color="#60a5fa" />
                  Export Threat Log (JSON)
                </button>

                <button
                  onClick={clearAllData}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    padding: '8px 16px',
                    borderRadius: '7px',
                    background: clearConfirm ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${clearConfirm ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)'}`,
                    color: clearConfirm ? '#f87171' : '#64748b',
                    fontSize: '12px',
                    fontWeight: clearConfirm ? '600' : '500',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    width: '100%',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(239,68,68,0.12)';
                    e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)';
                    e.currentTarget.style.color = '#fca5a5';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = clearConfirm ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.04)';
                    e.currentTarget.style.borderColor = clearConfirm ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.color = clearConfirm ? '#f87171' : '#64748b';
                  }}
                >
                  <TrashIcon size={13} />
                  {clearConfirm ? 'Click again to confirm clear' : 'Clear All Stored Data'}
                </button>
                {clearConfirm && (
                  <button
                    onClick={() => setClearConfirm(false)}
                    style={{
                      padding: '4px',
                      background: 'none',
                      border: 'none',
                      color: '#475569',
                      fontSize: '10px',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </Section>

            {/* Reference */}
            <Section title="REFERENCE">
              <div style={{ padding: '14px 16px' }}>
                <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.6' }}>
                  Detection taxonomy based on{' '}
                  <span style={{ color: '#60a5fa', fontWeight: '500' }}>
                    CrowdStrike Prompt Injection Taxonomy
                  </span>
                  {' '}covering 8 attack categories and 30+ techniques across Overt Instruction, Indirect Injection, Cognitive Control Bypass, Instruction Reformulation, and more.
                </div>
              </div>
            </Section>

          </div>
        </div>

        {/* ── Save button ── */}
        <div style={{
          position: 'sticky',
          bottom: '24px',
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: '8px',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #a855f7)',
            borderRadius: '9px',
            padding: '1.5px',
            boxShadow: '0 8px 24px rgba(59,130,246,0.3)',
          }}>
            <button
              onClick={saveAll}
              style={{
                padding: '10px 28px',
                borderRadius: '7.5px',
                background: '#020617',
                border: 'none',
                color: '#fff',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                letterSpacing: '0.04em',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#0f172a'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#020617'; }}
            >
              Save Settings
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── Mount ────────────────────────────────────────────────────────────────────

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Options />);

export default Options;
