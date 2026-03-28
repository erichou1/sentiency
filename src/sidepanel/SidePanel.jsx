/**
 * Sentiency SidePanel — Google Gemini sidebar style
 *
 * Color palette matched from screenshot:
 *   bg:           #131314
 *   surface:      #1e1f20
 *   surface2:     #282a2b
 *   text:         #e3e3e3
 *   textSub:      #9aa0a6
 *   blue:         #8ab4f8
 *   blueGrad:     linear-gradient(90deg,#4285f4,#8ab4f8)
 *   pill bg:      #1e2021
 *   input bg:     #1e2021
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { analyzeText } from '../pipeline/threat-pipeline.js';

// ─── Tokens ───────────────────────────────────────────────────────────────────

const T = {
  bg:       '#131314',
  surface:  '#1e1f20',
  surface2: '#282a2b',
  border:   '#3c4043',
  text:     '#e3e3e3',
  sub:      '#9aa0a6',
  dim:      '#5f6368',
  blue:     '#8ab4f8',
  green:    '#81c995',
  red:      '#f28b82',
  yellow:   '#fdd663',
  orange:   '#fcad70',
  purple:   '#c58af9',
};

const SEV_COLOR = {
  CRITICAL: T.red,
  HIGH:     T.orange,
  MEDIUM:   T.yellow,
  LOW:      T.blue,
};

const fc = s => SEV_COLOR[s] ?? T.blue;

// ─── Keyframes (injected once) ────────────────────────────────────────────────

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html,body,#root { width:100%; height:100%; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#3c4043; border-radius:4px; }
  @keyframes slideUp {
    from { opacity:0; transform:translateY(12px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes pulseRed {
    0%,100% { opacity:1; } 50% { opacity:0.6; }
  }
  .slide-up { animation: slideUp 0.25s cubic-bezier(.2,0,.0,1) both; }
  .pulse-red { animation: pulseRed 1.5s ease infinite; }
`;

// ─── Icons (Heroicons-style, 24px grid, 1.5 stroke) ──────────────────────────

const I = ({ size = 20, children, style, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color || 'currentColor'} strokeWidth="1.75"
    strokeLinecap="round" strokeLinejoin="round" style={style}>
    {children}
  </svg>
);

// Shield with check (safe)
const ShieldOk = ({ size = 20, color = T.green }) => (
  <I size={size} color={color}>
    <path d="M12 2L4 5v6c0 5.25 3.5 10.15 8 11.5C16.5 21.15 20 16.25 20 11V5L12 2z" fill={color} fillOpacity="0.12"/>
    <path d="M12 2L4 5v6c0 5.25 3.5 10.15 8 11.5C16.5 21.15 20 16.25 20 11V5L12 2z"/>
    <polyline points="9 12 11 14 15 10" strokeWidth="2"/>
  </I>
);

// Shield with exclamation (threat)
const ShieldWarn = ({ size = 20, color = T.red }) => (
  <I size={size} color={color}>
    <path d="M12 2L4 5v6c0 5.25 3.5 10.15 8 11.5C16.5 21.15 20 16.25 20 11V5L12 2z" fill={color} fillOpacity="0.12"/>
    <path d="M12 2L4 5v6c0 5.25 3.5 10.15 8 11.5C16.5 21.15 20 16.25 20 11V5L12 2z"/>
    <line x1="12" y1="8" x2="12" y2="13" strokeWidth="2"/>
    <circle cx="12" cy="16.5" r="0.85" fill={color} stroke="none"/>
  </I>
);

// Arrow up-right send
const SendIcon = ({ size = 18 }) => (
  <I size={size}>
    <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/>
  </I>
);

// X close
const XIcon = ({ size = 14 }) => (
  <I size={size}>
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </I>
);

// Chevron down (animatable)
const ChevDown = ({ size = 14, open = false }) => (
  <I size={size} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .18s' }}>
    <polyline points="6 9 12 15 18 9"/>
  </I>
);

// Clipboard
const ClipboardIcon = ({ size = 17 }) => (
  <I size={size}>
    <rect x="8" y="2" width="8" height="4" rx="1.5"/>
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
  </I>
);

// Magnifying glass with sparkle (scan)
const ScanIcon = ({ size = 17 }) => (
  <I size={size}>
    <circle cx="11" cy="11" r="7"/>
    <line x1="16.5" y1="16.5" x2="22" y2="22"/>
    <line x1="11" y1="7" x2="11" y2="9" strokeWidth="2"/>
    <line x1="11" y1="13" x2="11" y2="15" strokeWidth="2"/>
    <line x1="7" y1="11" x2="9" y2="11" strokeWidth="2"/>
    <line x1="13" y1="11" x2="15" y2="11" strokeWidth="2"/>
  </I>
);

// Clock (history)
const HistoryIcon = ({ size = 17 }) => (
  <I size={size}>
    <circle cx="12" cy="12" r="9"/>
    <polyline points="12 7 12 12 15.5 14.5"/>
  </I>
);

// Gear (settings)
const GearIcon = ({ size = 17 }) => (
  <I size={size}>
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </I>
);

// Key
const KeyIcon = ({ size = 17 }) => (
  <I size={size}>
    <circle cx="8" cy="15" r="4"/>
    <line x1="11.5" y1="11.5" x2="20" y2="3"/>
    <line x1="17" y1="6" x2="19" y2="8"/>
  </I>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relTime(ts) {
  const d = Date.now() - ts;
  if (d < 60000) return 'just now';
  if (d < 3600000) return `${Math.floor(d/60000)}m ago`;
  if (d < 86400000) return `${Math.floor(d/3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

// ─── Sub-components ───────────────────────────────────────────────────────────

// Gemini-style pill suggestion button
function Pill({ icon, label, onClick, style: extra }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '13px 16px',
        background: hov ? T.surface2 : T.surface,
        border: 'none', borderRadius: 24,
        color: T.text, fontSize: 14, fontWeight: 400,
        cursor: 'pointer', textAlign: 'left',
        transition: 'background .15s',
        ...extra,
      }}
    >
      <span style={{ color: T.sub, display: 'flex', flexShrink: 0 }}>{icon}</span>
      {label}
    </button>
  );
}

// Compact nav tab (bottom strip)
function Tab({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
      flex: 1, padding: '8px 4px', background: 'none', border: 'none',
      cursor: 'pointer',
      color: active ? T.blue : T.dim,
      fontSize: 10, fontWeight: active ? 600 : 400,
      transition: 'color .15s',
    }}>
      {icon}
      {label}
    </button>
  );
}

// Toggle switch
function Toggle({ on, onChange }) {
  return (
    <div onClick={() => onChange(!on)} style={{
      width: 44, height: 24, borderRadius: 12, flexShrink: 0,
      background: on ? T.blue : T.surface2,
      position: 'relative', cursor: 'pointer',
      transition: 'background .2s',
    }}>
      <div style={{
        position: 'absolute', top: 3,
        left: on ? 23 : 3,
        width: 18, height: 18, borderRadius: '50%',
        background: on ? T.bg : T.sub,
        transition: 'left .18s cubic-bezier(.16,1,.3,1)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
      }}/>
    </div>
  );
}

// Expandable threat row in history
function ThreatRow({ t, i }) {
  const [open, setOpen] = useState(false);
  const color = fc(t.severity);
  return (
    <div className="slide-up" style={{
      animationDelay: `${i*25}ms`,
      background: T.surface, borderRadius: 12,
      border: `1px solid ${T.border}`, marginBottom: 8, overflow: 'hidden',
    }}>
      <div onClick={() => setOpen(o=>!o)} style={{
        display:'flex', alignItems:'center', gap:10,
        padding:'11px 14px', cursor:'pointer',
      }}>
        <div style={{ width:8, height:8, borderRadius:'50%', background:color, flexShrink:0 }}/>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:500, color:T.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {t.attackClass ?? 'Unknown Attack'}
          </div>
          <div style={{ fontSize:11, color:T.sub, marginTop:2 }}>
            {t.technique?.slice(0,32) ?? t.source ?? '—'} · {relTime(t.timestamp)}
          </div>
        </div>
        <span style={{ fontSize:10, fontWeight:600, color, background:`${color}18`, padding:'2px 8px', borderRadius:20, flexShrink:0 }}>
          {t.severity}
        </span>
        <span style={{ color:T.dim }}><ChevDown open={open}/></span>
      </div>
      {open && (
        <div style={{ padding:'0 14px 12px', borderTop:`1px solid ${T.border}` }}>
          {t.taxonomyPath?.length > 0 && (
            <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginTop:10 }}>
              {t.taxonomyPath.map((p,j) => (
                <span key={j} style={{ fontSize:10, color:T.sub, background:T.surface2, padding:'2px 8px', borderRadius:20 }}>{p}</span>
              ))}
            </div>
          )}
          {t.intent && <div style={{ fontSize:12, color:T.sub, fontStyle:'italic', marginTop:8, lineHeight:1.6 }}>"{t.intent}"</div>}
          {t.originalText && (
            <pre style={{
              fontSize:11, fontFamily:'monospace', color:T.sub, background:T.bg,
              borderRadius:8, padding:'8px 10px', marginTop:8,
              maxHeight:60, overflow:'auto', whiteSpace:'pre-wrap', wordBreak:'break-all',
              border:`1px solid ${T.border}`,
            }}>{t.originalText.slice(0,220)}{t.originalText.length>220?'…':''}</pre>
          )}
        </div>
      )}
    </div>
  );
}

// Large threat alert card (shown in home tab on detection)
function ThreatAlert({ threat, onDismiss }) {
  const color = fc(threat.severity);
  const pct = Math.round((threat.confidence ?? 0) * 100);

  return (
    <div className="slide-up" style={{
      background: T.surface, borderRadius: 16,
      border: `1px solid ${T.border}`,
      overflow: 'hidden', marginBottom: 16,
    }}>
      {/* color bar */}
      <div style={{ height:3, background:`linear-gradient(to right,${color},${T.blue})` }}/>
      <div style={{ padding:'14px 16px 14px' }}>

        {/* header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <ShieldWarn size={18} color={color}/>
            <span style={{ fontSize:11, fontWeight:600, color, background:`${color}18`, padding:'2px 9px', borderRadius:20, letterSpacing:'0.05em' }}>
              {threat.severity}
            </span>
          </div>
          <button onClick={onDismiss} style={{ background:'none', border:'none', cursor:'pointer', color:T.dim, display:'flex', padding:2 }}>
            <XIcon/>
          </button>
        </div>

        {/* title */}
        <div style={{ fontSize:16, fontWeight:600, color:T.text, marginBottom:4 }}>
          {threat.attackClass ?? 'Prompt Injection'}
        </div>
        {threat.technique && (
          <div style={{ fontSize:12, color:T.sub, marginBottom:12 }}>{threat.technique}</div>
        )}

        {/* confidence */}
        <div style={{ marginBottom:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
            <span style={{ fontSize:11, color:T.sub }}>Confidence</span>
            <span style={{ fontSize:11, fontWeight:600, color }}>{pct}%</span>
          </div>
          <div style={{ height:3, borderRadius:2, background:T.surface2 }}>
            <div style={{ height:'100%', width:`${pct}%`, borderRadius:2, background:`linear-gradient(to right,#4285f4,${color})`, transition:'width .5s ease' }}/>
          </div>
        </div>

        {/* intent */}
        {threat.intent && (
          <div style={{ fontSize:12, color:T.sub, fontStyle:'italic', lineHeight:1.6, marginBottom:12 }}>
            "{threat.intent}"
          </div>
        )}

        {/* taxonomy */}
        {threat.taxonomyPath?.length > 0 && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginBottom:12 }}>
            {threat.taxonomyPath.map((p,i) => {
              const last = i === threat.taxonomyPath.length-1;
              return <span key={i} style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background:last?`${color}18`:T.surface2, color:last?color:T.sub }}>{p}</span>;
            })}
          </div>
        )}

        {/* injection text */}
        {threat.originalText && (
          <pre style={{
            fontSize:11, fontFamily:'monospace', color:T.sub, background:T.bg,
            borderRadius:8, padding:'8px 10px', marginBottom: threat.decodedText ? 8 : 12,
            maxHeight:72, overflow:'auto', whiteSpace:'pre-wrap', wordBreak:'break-all',
            border:`1px solid ${T.border}`,
          }}>{threat.originalText.slice(0,300)}{threat.originalText.length>300?'…':''}</pre>
        )}

        {/* decoded */}
        {threat.decodedText && threat.decodedText !== threat.originalText && (
          <div style={{ marginBottom:12 }}>
            <div style={{ fontSize:10, fontWeight:700, color:T.purple, letterSpacing:'0.06em', marginBottom:4 }}>DECODED</div>
            <pre style={{
              fontSize:11, fontFamily:'monospace', color:'#c58af9',
              background:'rgba(197,138,249,0.06)', borderRadius:8,
              padding:'8px 10px', maxHeight:64, overflow:'auto',
              whiteSpace:'pre-wrap', wordBreak:'break-all',
              border:'1px solid rgba(197,138,249,0.2)',
            }}>{threat.decodedText.slice(0,300)}{threat.decodedText.length>300?'…':''}</pre>
          </div>
        )}

        {/* actions */}
        <div style={{ display:'flex', gap:8 }}>
          {[
            { label:'Remove',    color:T.green,  bg:`${T.green}18`  },
            { label:'Highlight', color:T.yellow, bg:`${T.yellow}18` },
            { label:'Block',     color:T.red,    bg:`${T.red}18`    },
          ].map(({ label, color: c, bg }) => (
            <button key={label} style={{
              flex:1, padding:'8px 0', borderRadius:20,
              background:bg, color:c, border:`1px solid ${c}30`,
              fontSize:12, fontWeight:600, cursor:'pointer',
            }}
              onMouseEnter={e=>e.currentTarget.style.filter='brightness(1.2)'}
              onMouseLeave={e=>e.currentTarget.style.filter='none'}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Analyze text manually from sidebar ──────────────────────────────────────

function AnalyzeInput({ onThreat }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(null); // null | 'analyzing' | 'clean' | 'threat'
  const [hov, setHov] = useState(false);

  const analyze = async () => {
    if (!text.trim()) return;
    setStatus('analyzing');
    try {
      const threat = await analyzeText(text.trim(), 'MANUAL');
      if (threat) {
        onThreat(threat);
        setStatus('threat');
      } else {
        setStatus('clean');
      }
      setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus(null);
    }
  };

  const statusColor = status === 'threat' ? T.red : status === 'clean' ? T.green : T.blue;
  const statusLabel = status === 'analyzing' ? 'Analyzing…' : status === 'clean' ? 'No injection found' : status === 'threat' ? 'Injection detected!' : '';

  return (
    <div style={{ background:T.surface, borderRadius:16, border:`1px solid ${T.border}`, overflow:'hidden' }}>
      {/* Input */}
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => { if ((e.metaKey||e.ctrlKey) && e.key==='Enter') analyze(); }}
        placeholder="Paste or type text to scan for injections…"
        rows={4}
        style={{
          width:'100%', background:'transparent', border:'none',
          padding:'14px 14px 8px', color:T.text, fontSize:13,
          resize:'none', outline:'none', fontFamily:'inherit',
          lineHeight:1.6, display:'block',
          wordBreak:'break-word', overflowWrap:'break-word',
        }}
      />

      {/* Status */}
      {statusLabel && (
        <div style={{ padding:'2px 14px 4px', fontSize:11, color:statusColor }}>{statusLabel}</div>
      )}

      {/* Bottom bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 10px 8px', borderTop:`1px solid ${T.border}` }}>
        <button
          onClick={async () => {
            try {
              const clipText = await navigator.clipboard.readText();
              if (clipText) setText(clipText);
            } catch {}
          }}
          style={{
            display:'flex', alignItems:'center', gap:5,
            background:'none', border:`1px solid ${T.border}`, borderRadius:20,
            cursor:'pointer', color:T.sub, fontSize:11, padding:'4px 10px',
          }}
        >
          <ClipboardIcon size={12}/> Paste clipboard
        </button>
        <button
          onClick={analyze}
          disabled={!text.trim() || status === 'analyzing'}
          onMouseEnter={() => setHov(true)}
          onMouseLeave={() => setHov(false)}
          style={{
            width:34, height:34, borderRadius:'50%', border:'none',
            background: text.trim() ? (hov ? '#5a94e8' : T.blue) : T.surface2,
            color: text.trim() ? T.bg : T.dim,
            cursor: text.trim() ? 'pointer' : 'default',
            display:'flex', alignItems:'center', justifyContent:'center',
            transition:'background .15s', flexShrink:0,
          }}
        >
          {status === 'analyzing'
            ? <span style={{ fontSize:10, fontWeight:700 }}>…</span>
            : <SendIcon size={15}/>}
        </button>
      </div>
    </div>
  );
}

// ─── Main SidePanel ───────────────────────────────────────────────────────────

export default function SidePanel() {
  const [view, setView]           = useState('home');
  const [threats, setThreats]     = useState([]);
  const [activeThreat, setActiveThreat] = useState(null);
  const [engines, setEngines]     = useState({ dom:true, clipboard:true, session:true });
  const [apiKey, setApiKey]       = useState('');
  const [apiStatus, setApiStatus] = useState('unknown'); // unknown | ok | missing
  const [apiSaved, setApiSaved]   = useState(false);
  const [showKey, setShowKey]     = useState(false);
  const [isLLM, setIsLLM]         = useState(false);
  const [sessionHealth, setSessionHealth] = useState('safe'); // safe | warning | compromised

  // ── Inject CSS once ──────────────────────────────────────────────────────
  useEffect(() => {
    if (document.getElementById('sentiency-sp-css')) return;
    const s = document.createElement('style');
    s.id = 'sentiency-sp-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }, []);

  // ── Load from storage ────────────────────────────────────────────────────
  useEffect(() => {
    chrome.storage.local.get(['threatLog', 'settings', 'apiKey'], (r) => {
      setThreats(r.threatLog ?? []);
      if (r.settings) {
        setEngines({
          dom:       r.settings.domScannerEnabled       ?? true,
          clipboard: r.settings.clipboardInterceptorEnabled ?? true,
          session:   r.settings.sessionMonitorEnabled   ?? true,
        });
      }
      const k = r.apiKey ?? '';
      setApiKey(k);
      setApiStatus(k ? 'ok' : 'missing');
    });

    // Check if current tab is an LLM platform
    chrome.tabs.query({ active:true, currentWindow:true }, ([tab]) => {
      if (tab?.url) {
        const llmHosts = ['claude.ai','chatgpt.com','chat.openai.com','gemini.google.com'];
        setIsLLM(llmHosts.some(h => tab.url.includes(h)));
      }
    });
  }, []);

  // ── Listen for new threats + session health updates ──────────────────────
  useEffect(() => {
    // Via runtime messages (works when sidepanel is already open)
    const msgHandler = (msg) => {
      if (msg.type === 'THREAT_DETECTED' && msg.threat) {
        setThreats(p => [msg.threat, ...p].slice(0, 100));
        setActiveThreat(msg.threat);
        setView('home');
        if (msg.threat.source === 'SESSION_MONITOR') {
          setSessionHealth('compromised');
        }
      }
      if (msg.type === 'SESSION_HEALTH') {
        setSessionHealth(msg.health ?? 'safe');
      }
    };
    chrome.runtime.onMessage.addListener(msgHandler);

    // Via storage.onChanged — fires even if panel was closed and just opened
    // threat-pipeline.js writes `latestThreat` on every detection
    const storageHandler = (changes) => {
      if (changes.latestThreat?.newValue) {
        const threat = changes.latestThreat.newValue;
        setThreats(p => {
          // Avoid duplicate if already in list
          if (p.some(t => t.id === threat.id)) return p;
          return [threat, ...p].slice(0, 100);
        });
        setActiveThreat(threat);
        setView('home');
        if (threat.source === 'SESSION_MONITOR') setSessionHealth('compromised');
      }
    };
    chrome.storage.onChanged.addListener(storageHandler);

    return () => {
      chrome.runtime.onMessage.removeListener(msgHandler);
      chrome.storage.onChanged.removeListener(storageHandler);
    };
  }, []);

  // ── Save engine settings ─────────────────────────────────────────────────
  const saveEngines = useCallback((next) => {
    chrome.storage.local.get(['settings'], (r) => {
      chrome.storage.local.set({ settings: {
        ...(r.settings ?? {}),
        domScannerEnabled:           next.dom,
        clipboardInterceptorEnabled: next.clipboard,
        sessionMonitorEnabled:       next.session,
      }});
    });
  }, []);

  const toggleEng = (k) => setEngines(p => {
    const n = { ...p, [k]: !p[k] };
    saveEngines(n);
    return n;
  });

  // ── Save API key (using correct storage key "apiKey") ────────────────────
  const saveKey = () => {
    // Uses the same key that storage.getApiKey() reads ("apiKey")
    chrome.storage.local.set({ apiKey: apiKey.trim() }, () => {
      setApiStatus(apiKey.trim() ? 'ok' : 'missing');
      setApiSaved(true);
      setTimeout(() => setApiSaved(false), 2500);
    });
  };

  // ── Test API key ─────────────────────────────────────────────────────────
  const testKey = async () => {
    if (!apiKey.trim()) return;
    const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent?key=${apiKey.trim()}`;
    try {
      const r = await fetch(testUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents:[{ parts:[{ text:'Say OK' }] }], generationConfig:{ maxOutputTokens:5 } }),
      });
      setApiStatus(r.ok ? 'ok' : 'missing');
    } catch {
      setApiStatus('missing');
    }
  };

  const clearAll = () => {
    chrome.storage.local.set({ threatLog:[] });
    setThreats([]); setActiveThreat(null);
  };

  const ORDER = ['CRITICAL','HIGH','MEDIUM','LOW'];
  const highestSev = threats.length > 0 ? ORDER.find(s => threats.some(t => t.severity===s)) : null;
  const sessionColor = sessionHealth === 'compromised' ? T.red : sessionHealth === 'warning' ? T.yellow : T.green;
  const sessionLabel = sessionHealth === 'compromised' ? 'Threat Detected' : sessionHealth === 'warning' ? 'Potential Attack' : 'Session Safe';

  // ─── Views ──────────────────────────────────────────────────────────────

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', background:T.bg, color:T.text, fontFamily:'-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif', fontSize:14, overflow:'hidden' }}>

      {/* ══ BODY ══ */}
      <div style={{ flex:1, overflowY:'auto', padding:'0 16px' }}>

        {/* ════ HOME ════ */}
        {view === 'home' && (
          <div>
            {/* Greeting */}
            <div style={{ paddingTop:32, paddingBottom:24 }}>
              <div style={{ fontSize:11, fontWeight:600, color:T.sub, letterSpacing:'0.06em', marginBottom:8 }}>
                SENTIENCY
              </div>
              {activeThreat ? (
                <>
                  <div style={{ fontSize:26, fontWeight:400, color:T.text, lineHeight:1.3, marginBottom:4 }}>
                    Threat detected
                  </div>
                  <div style={{ fontSize:15, fontWeight:300, color:T.sub }}>
                    {activeThreat.attackClass ?? 'Prompt injection found.'}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize:26, fontWeight:400, lineHeight:1.3, marginBottom:4 }}>
                    <span style={{ color:T.text }}>Your session is </span>
                    <span style={{ color: highestSev ? fc(highestSev) : T.green }}>
                      {highestSev ? 'at risk' : 'protected'}
                    </span>
                  </div>
                  <div style={{ fontSize:15, fontWeight:300, color:T.sub }}>
                    {threats.length > 0
                      ? `${threats.length} threat${threats.length>1?'s':''} detected this session.`
                      : 'No injections detected. All engines active.'}
                  </div>
                </>
              )}
            </div>

            {/* Active threat card */}
            {activeThreat && (
              <ThreatAlert threat={activeThreat} onDismiss={() => setActiveThreat(null)}/>
            )}

            {/* LLM session health banner */}
            {isLLM && (
              <div style={{
                display:'flex', alignItems:'center', gap:10,
                background: T.surface, borderRadius:12,
                border:`1px solid ${sessionColor}30`,
                padding:'11px 14px', marginBottom:14,
              }}>
                {sessionHealth === 'safe' ? <ShieldOk size={18}/> : <ShieldWarn size={18} color={sessionColor}/>}
                <div>
                  <div style={{ fontSize:12, fontWeight:600, color:sessionColor }}>{sessionLabel}</div>
                  <div style={{ fontSize:11, color:T.sub }}>Session Monitor is watching this conversation</div>
                </div>
              </div>
            )}

            {/* No-threat quick actions (Gemini pill style) */}
            {!activeThreat && (
              <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:16 }}>
                <Pill icon={<ScanIcon/>}      label="Scan clipboard for injections"  onClick={async () => {
                  try {
                    const clipText = await navigator.clipboard.readText();
                    if (!clipText) return;
                    const threat = await analyzeText(clipText, 'CLIPBOARD_SCAN');
                    if (threat) {
                      setActiveThreat(threat);
                      setThreats(p => [threat, ...p]);
                    }
                  } catch {}
                }}/>
                <Pill icon={<HistoryIcon/>}   label="View threat history"            onClick={() => setView('history')}/>
                <Pill icon={<KeyIcon/>}        label={apiStatus==='ok' ? 'API key configured ✓' : 'Configure API key →'} onClick={() => setView('settings')}
                  style={{ color: apiStatus==='ok' ? T.text : T.blue }}
                />
              </div>
            )}

            {/* Analysis input */}
            <AnalyzeInput onThreat={(t) => { setActiveThreat(t); setThreats(p=>[t,...p]); }}/>

            {/* Stat strip */}
            {threats.length > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:12, marginBottom:4, padding:'10px 12px', background:T.surface, borderRadius:12, border:`1px solid ${T.border}` }}>
                <span style={{ fontSize:12, color:T.sub }}>{threats.length} threat{threats.length>1?'s':''} detected</span>
                {highestSev && (
                  <>
                    <span style={{ color:T.border }}>·</span>
                    <span style={{ fontSize:12, fontWeight:600, color:fc(highestSev) }}>{highestSev}</span>
                  </>
                )}
                <span style={{ color:T.border }}>·</span>
                <span style={{ fontSize:12, fontWeight:600, color:sessionColor }}>{sessionLabel}</span>
              </div>
            )}
          </div>
        )}

        {/* ════ HISTORY ════ */}
        {view === 'history' && (
          <div style={{ paddingTop:24, paddingBottom:16 }}>
            <div style={{ fontSize:26, fontWeight:400, color:T.text, marginBottom:4 }}>Threat history</div>
            <div style={{ fontSize:14, color:T.sub, marginBottom:20 }}>
              {threats.length} detection{threats.length!==1?'s':''} this session
            </div>

            {threats.length === 0 ? (
              <div style={{ textAlign:'center', padding:'40px 0', color:T.sub }}>
                <ShieldOk size={40}/>
                <div style={{ marginTop:12, fontSize:14 }}>No threats detected</div>
              </div>
            ) : (
              threats.slice(0,50).map((t,i) => <ThreatRow key={t.id??i} t={t} i={i}/>)
            )}
          </div>
        )}

        {/* ════ SETTINGS ════ */}
        {view === 'settings' && (
          <div style={{ paddingTop:24, paddingBottom:20 }}>
            <div style={{ fontSize:26, fontWeight:400, color:T.text, marginBottom:4 }}>Settings</div>
            <div style={{ fontSize:14, color:T.sub, marginBottom:24 }}>Configure Sentiency</div>

            {/* API Key */}
            <div style={{ marginBottom:20 }}>
              <div style={{ fontSize:12, fontWeight:600, color:T.sub, letterSpacing:'0.06em', marginBottom:10 }}>GEMINI API KEY</div>
              <div style={{ background:T.surface, borderRadius:16, border:`1px solid ${T.border}`, padding:'14px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:12 }}>
                  <div style={{ width:7, height:7, borderRadius:'50%', background:apiStatus==='ok'?T.green:T.red }}/>
                  <span style={{ fontSize:12, fontWeight:600, color:apiStatus==='ok'?T.green:T.red }}>
                    {apiStatus==='ok' ? 'Connected' : 'Not configured'}
                  </span>
                </div>
                <div style={{ position:'relative', marginBottom:10 }}>
                  <input
                    type={showKey?'text':'password'}
                    value={apiKey}
                    onChange={e => setApiKey(e.target.value)}
                    onKeyDown={e => e.key==='Enter' && saveKey()}
                    placeholder="AIza..."
                    style={{
                      width:'100%', background:T.surface2, border:`1px solid ${T.border}`,
                      borderRadius:10, padding:'10px 40px 10px 12px',
                      color:T.text, fontSize:12, outline:'none', fontFamily:'monospace',
                    }}
                    onFocus={e => e.target.style.borderColor=T.blue}
                    onBlur={e => e.target.style.borderColor=T.border}
                  />
                  <button onClick={() => setShowKey(v=>!v)} style={{
                    position:'absolute', right:10, top:'50%', transform:'translateY(-50%)',
                    background:'none', border:'none', cursor:'pointer', color:T.sub, fontSize:11,
                  }}>{showKey?'hide':'show'}</button>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={saveKey} style={{
                    flex:1, padding:'9px 0', borderRadius:20,
                    background: apiSaved ? `${T.green}20` : T.blue,
                    border:`1px solid ${apiSaved?T.green+'50':'transparent'}`,
                    color: apiSaved ? T.green : T.bg,
                    fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .2s',
                  }}>
                    {apiSaved ? '✓ Saved' : 'Save'}
                  </button>
                  <button onClick={testKey} style={{
                    flex:1, padding:'9px 0', borderRadius:20,
                    background:T.surface2, border:`1px solid ${T.border}`,
                    color:T.sub, fontSize:13, cursor:'pointer',
                  }}>
                    Test Key
                  </button>
                </div>
                <div style={{ fontSize:11, color:T.dim, marginTop:10, lineHeight:1.5 }}>
                  Get a free key at <span style={{ color:T.blue }}>aistudio.google.com</span>
                </div>
              </div>
            </div>

            {/* Engines */}
            <div style={{ marginBottom:20 }}>
              <div style={{ fontSize:12, fontWeight:600, color:T.sub, letterSpacing:'0.06em', marginBottom:10 }}>DETECTION ENGINES</div>
              <div style={{ background:T.surface, borderRadius:16, border:`1px solid ${T.border}`, overflow:'hidden' }}>
                {[
                  { k:'dom',       label:'DOM Scanner',           desc:'Scans page for hidden injection text' },
                  { k:'clipboard', label:'Clipboard Interceptor', desc:'Analyzes pasted content before it reaches AI' },
                  { k:'session',   label:'Session Monitor',       desc:'Detects multi-turn attack patterns in LLM chats' },
                ].map(({ k, label, desc }, i, a) => (
                  <div key={k} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderBottom: i<a.length-1?`1px solid ${T.border}`:'none' }}>
                    <div style={{ width:7, height:7, borderRadius:'50%', background:engines[k]?T.green:T.dim, flexShrink:0, transition:'background .2s' }}/>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, color:T.text }}>{label}</div>
                      <div style={{ fontSize:11, color:T.sub, marginTop:1 }}>{desc}</div>
                    </div>
                    <Toggle on={engines[k]} onChange={() => toggleEng(k)}/>
                  </div>
                ))}
              </div>
            </div>

            {/* Data */}
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:T.sub, letterSpacing:'0.06em', marginBottom:10 }}>DATA</div>
              <div style={{ background:T.surface, borderRadius:16, border:`1px solid ${T.border}`, overflow:'hidden' }}>
                <button onClick={() => {
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(new Blob([JSON.stringify(threats,null,2)],{type:'application/json'}));
                  a.download = 'sentiency-threats.json'; a.click();
                }} style={{ display:'block', width:'100%', padding:'12px 14px', background:'none', border:'none', borderBottom:`1px solid ${T.border}`, color:T.sub, fontSize:13, cursor:'pointer', textAlign:'left' }}>
                  Export threat log
                </button>
                <button onClick={clearAll} style={{ display:'block', width:'100%', padding:'12px 14px', background:'none', border:'none', color:T.red, fontSize:13, cursor:'pointer', textAlign:'left' }}>
                  Clear all data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ══ BOTTOM NAV ══ */}
      <div style={{ borderTop:`1px solid ${T.border}`, display:'flex', background:T.bg, paddingBottom:4, paddingTop:2, flexShrink:0 }}>
        {/* Shield */}
        <Tab active={view==='home'} onClick={()=>setView('home')}
          icon={<ShieldOk size={20} color={view==='home' ? T.blue : T.dim}/>}
          label="Shield"/>
        {/* History with badge */}
        <button onClick={()=>setView('history')} style={{
          display:'flex', flexDirection:'column', alignItems:'center', gap:3,
          flex:1, padding:'8px 4px', background:'none', border:'none', cursor:'pointer',
          color: view==='history' ? T.blue : T.dim,
          fontSize:10, fontWeight: view==='history' ? 600 : 400,
          position:'relative',
        }}>
          <span style={{ position:'relative', display:'inline-flex' }}>
            <HistoryIcon size={20}/>
            {threats.length > 0 && (
              <span style={{
                position:'absolute', top:-5, right:-8,
                background:T.red, color:'#fff',
                borderRadius:8, fontSize:9, fontWeight:700,
                padding:'1px 4px', minWidth:14, textAlign:'center', lineHeight:'14px',
                pointerEvents:'none',
              }}>
                {threats.length > 99 ? '99+' : threats.length}
              </span>
            )}
          </span>
          History
        </button>
        {/* Settings */}
        <Tab active={view==='settings'} onClick={()=>setView('settings')}
          icon={<GearIcon size={20}/>}
          label="Settings"/>
      </div>
    </div>
  );
}
