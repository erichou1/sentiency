import React, { useState } from 'react';

const SEVERITY_CONFIG = {
  CRITICAL: { dot: '#ef4444', bg: '#ef444422', border: '#ef444455' },
  HIGH:     { dot: '#f97316', bg: '#f9731622', border: '#f9731655' },
  MEDIUM:   { dot: '#eab308', bg: '#eab30822', border: '#eab30855' },
  LOW:      { dot: '#3b82f6', bg: '#3b82f622', border: '#3b82f655' },
};

/**
 * Generate a short abbreviation from an attack class name.
 * e.g. "Instruction Reformulation Indirect" -> "IRI"
 */
function abbrev(str) {
  if (!str) return '??';
  return str
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .map(w => w[0].toUpperCase())
    .join('')
    .slice(0, 4);
}

/**
 * ThreatBadge — small inline badge that expands on hover and opens ThreatPanel on click.
 *
 * @param {{ threat: object }} props
 */
export function ThreatBadge({ threat }) {
  const [hovered, setHovered] = useState(false);

  if (!threat) return null;

  const sevCfg = SEVERITY_CONFIG[threat.severity] ?? SEVERITY_CONFIG.LOW;
  const short = abbrev(threat.attackClass);
  const fullClass = threat.attackClass ?? 'Unknown';
  const confidence = Math.round((threat.confidence ?? 0) * 100);

  const handleClick = () => {
    document.dispatchEvent(new CustomEvent('sentiency-open-threat-panel', { detail: { threat } }));
  };

  return (
    <span
      title={`${fullClass} — ${confidence}% confidence`}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: hovered ? '3px 9px 3px 7px' : '3px 7px',
        borderRadius: '100px',
        background: hovered ? sevCfg.bg : 'rgba(255,255,255,0.07)',
        border: `1px solid ${hovered ? sevCfg.border : 'rgba(255,255,255,0.15)'}`,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        userSelect: 'none',
        verticalAlign: 'middle',
        lineHeight: 1,
      }}
    >
      {/* Severity dot */}
      <span style={{
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        background: sevCfg.dot,
        flexShrink: 0,
        boxShadow: `0 0 ${hovered ? '6px' : '3px'} ${sevCfg.dot}88`,
        transition: 'box-shadow 0.2s ease',
      }} />

      {/* Abbreviation */}
      <span style={{
        fontSize: '10px',
        fontWeight: '700',
        letterSpacing: '0.06em',
        color: hovered ? sevCfg.dot : '#94a3b8',
        transition: 'color 0.2s ease',
      }}>
        {short}
      </span>

      {/* Expanded label on hover */}
      {hovered && (
        <span style={{
          fontSize: '10px',
          fontWeight: '500',
          color: sevCfg.dot,
          maxWidth: '160px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {fullClass} &middot; {confidence}%
        </span>
      )}
    </span>
  );
}

export default ThreatBadge;
