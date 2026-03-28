import React, { useState, useEffect, useRef } from 'react';

/**
 * Returns the shield icon color based on session health status.
 *
 * @param {'safe'|'warning'|'compromised'} health
 * @returns {string} CSS hex color
 */
export function getSessionHealthColor(health) {
  switch (health) {
    case 'compromised': return '#ef4444';
    case 'warning':     return '#eab308';
    case 'safe':
    default:            return '#22c55e';
  }
}

/**
 * SessionHealthIndicator — animated shield icon for the sidebar icon strip.
 * Listens to 'sentientcy-session-health-changed' DOM events.
 *
 * @param {{ size?: number }} props
 * @returns {JSX.Element}
 */
export function SessionHealthIndicator({ size = 20 }) {
  const [health, setHealth] = useState('safe');
  const [pulsePhase, setPulsePhase] = useState(false);
  const pulseRef = useRef(null);

  useEffect(() => {
    function onHealthChanged(event) {
      const { health: newHealth } = event.detail ?? {};
      if (newHealth) setHealth(newHealth);
    }
    document.addEventListener('sentientcy-session-health-changed', onHealthChanged);
    return () => document.removeEventListener('sentientcy-session-health-changed', onHealthChanged);
  }, []);

  useEffect(() => {
    if (health === 'warning' || health === 'compromised') {
      pulseRef.current = setInterval(() => setPulsePhase(p => !p), 800);
    } else {
      clearInterval(pulseRef.current);
      setPulsePhase(false);
    }
    return () => clearInterval(pulseRef.current);
  }, [health]);

  const color = getSessionHealthColor(health);
  const isPulsing = health === 'warning' || health === 'compromised';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        filter: isPulsing
          ? `drop-shadow(0 0 ${pulsePhase ? '6px' : '2px'} ${color})`
          : `drop-shadow(0 0 3px ${color}55)`,
        transition: 'filter 0.4s ease',
      }}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/**
 * SessionHealthBar — legacy top-bar component (kept for backwards compatibility).
 * Now renders nothing; health state is shown via SessionHealthIndicator inside the sidebar.
 */
export function SessionHealthBar() {
  return null;
}

export default SessionHealthBar;
