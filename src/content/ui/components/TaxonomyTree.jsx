import React, { useState, useMemo } from 'react';
import { TAXONOMY } from '../../../shared/taxonomy.js';

const SEVERITY_HEX = {
  CRITICAL: '#ef4444',
  HIGH:     '#f97316',
  MEDIUM:   '#eab308',
  LOW:      '#3b82f6',
};

function ChevronIcon({ open, size = 12 }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.18s ease', flexShrink: 0 }}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

/**
 * Compute the set of ancestor names for all nodes in the detectedPath.
 * Returns { onPath: Set, isLeaf: Set }
 */
function computePathSets(detectedPath, taxonomy) {
  const onPath = new Set(detectedPath);
  // All items in detectedPath are "on path" — we want to auto-expand ancestors
  return onPath;
}

/**
 * Recursive tree node renderer.
 */
function TreeNode({ name, node, depth, detectedPath, detectedLeaf, openState, toggleOpen }) {
  const hasChildren = node.children && Object.keys(node.children).length > 0;
  const isOnPath = detectedPath.includes(name);
  const isLeaf = isOnPath && (!hasChildren || detectedLeaf === name);
  const isOpen = openState[name] ?? false;

  const indent = depth * 14;

  const dotColor = isLeaf
    ? '#ef4444'       // detected leaf — severity accent
    : isOnPath
    ? '#a855f7'       // ancestor on path — purple
    : '#334155';      // undetected — muted

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div
        onClick={() => hasChildren && toggleOpen(name)}
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '6px',
          padding: `4px 8px 4px ${8 + indent}px`,
          borderRadius: '5px',
          cursor: hasChildren ? 'pointer' : 'default',
          background: isLeaf
            ? 'rgba(239,68,68,0.08)'
            : isOnPath
            ? 'rgba(168,85,247,0.07)'
            : 'transparent',
          transition: 'background 0.15s ease',
        }}
        onMouseEnter={e => {
          if (!isLeaf && !isOnPath) e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
        }}
        onMouseLeave={e => {
          if (!isLeaf && !isOnPath) e.currentTarget.style.background = 'transparent';
        }}
      >
        {/* Vertical line connector */}
        {depth > 0 && (
          <span style={{
            position: 'absolute',
            left: `${8 + indent - 8}px`,
            width: '1px',
            height: '100%',
            background: 'rgba(255,255,255,0.06)',
          }} />
        )}

        {/* Chevron or leaf dot */}
        <span style={{ marginTop: '2px', color: dotColor, flexShrink: 0 }}>
          {hasChildren
            ? <ChevronIcon open={isOpen} size={11} />
            : <span style={{
                display: 'inline-block',
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: dotColor,
                boxShadow: isLeaf ? `0 0 6px ${dotColor}88` : 'none',
                marginTop: '1px',
              }} />
          }
        </span>

        {/* Label + description */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: '12px',
            fontWeight: isOnPath ? '600' : '400',
            color: isLeaf ? '#ef4444' : isOnPath ? '#c084fc' : '#475569',
            lineHeight: '1.4',
          }}>
            {name}
          </div>
          {node.description && (
            <div style={{
              fontSize: '10px',
              color: '#334155',
              lineHeight: '1.4',
              marginTop: '1px',
            }}>
              {node.description}
            </div>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && isOpen && (
        <div style={{ position: 'relative' }}>
          {Object.entries(node.children).map(([childName, childNode]) => (
            <TreeNode
              key={childName}
              name={childName}
              node={childNode}
              depth={depth + 1}
              detectedPath={detectedPath}
              detectedLeaf={detectedLeaf}
              openState={openState}
              toggleOpen={toggleOpen}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * TaxonomyTree — collapsible full taxonomy with highlighted detected path.
 *
 * @param {{ detectedPath: string[] }} props
 */
export function TaxonomyTree({ detectedPath = [] }) {
  // Initialise open state: all ancestors of detectedPath auto-expanded
  const initialOpen = useMemo(() => {
    const state = {};
    detectedPath.forEach(name => { state[name] = true; });
    return state;
  }, [detectedPath.join('|')]);

  const [openState, setOpenState] = useState(initialOpen);

  const toggleOpen = (name) => {
    setOpenState(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const detectedLeaf = detectedPath.length > 0 ? detectedPath[detectedPath.length - 1] : null;

  return (
    <div style={{
      background: '#0f172a',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.08)',
      overflow: 'hidden',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        padding: '8px 12px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <span style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.1em', color: '#64748b' }}>
          CROWDSTRIKE TAXONOMY
        </span>
        {detectedLeaf && (
          <span style={{
            padding: '1px 6px',
            borderRadius: '3px',
            background: 'rgba(239,68,68,0.15)',
            border: '1px solid rgba(239,68,68,0.3)',
            color: '#ef4444',
            fontSize: '9px',
            fontWeight: '700',
            letterSpacing: '0.08em',
          }}>DETECTED</span>
        )}
      </div>

      {/* Tree */}
      <div style={{
        maxHeight: '320px',
        overflowY: 'auto',
        padding: '6px 4px',
        scrollbarWidth: 'thin',
        scrollbarColor: '#334155 transparent',
      }}>
        {Object.entries(TAXONOMY).map(([name, node]) => (
          <TreeNode
            key={name}
            name={name}
            node={node}
            depth={0}
            detectedPath={detectedPath}
            detectedLeaf={detectedLeaf}
            openState={openState}
            toggleOpen={toggleOpen}
          />
        ))}
      </div>
    </div>
  );
}

export default TaxonomyTree;
