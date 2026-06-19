import React, { useState, useRef } from 'react';

const MODELS = [
  { value: 'auto',      label: 'Auto',      desc: 'Smart routing',     color: '#7c6af7', icon: '⚡' },
  { value: 'gemini',    label: 'Gemini',    desc: 'Fast & vision',     color: '#4285f4', icon: '✦' },
  { value: 'openai',    label: 'OpenAI',    desc: 'Research & web',    color: '#10a37f', icon: '◈' },
  { value: 'anthropic', label: 'Anthropic', desc: 'Complex reasoning', color: '#d97706', icon: '◆' },
];

export default function ModelSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = MODELS.find(m => m.value === value) || MODELS[0];

  const handleSelect = (v) => { onChange(v); setOpen(false); };

  /* Close on outside click */
  React.useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={styles.root}>
      <button
        style={{ ...styles.trigger, borderColor: open ? current.color : 'var(--border)' }}
        onClick={() => setOpen(v => !v)}
        title="Select AI model"
      >
        <span style={{ ...styles.dot, background: current.color }} />
        <span style={styles.label}>{current.icon} {current.label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {open && (
        <div style={styles.dropdown}>
          {MODELS.map(m => (
            <button
              key={m.value}
              style={{ ...styles.option, ...(m.value === value ? styles.optionActive : {}) }}
              onClick={() => handleSelect(m.value)}
            >
              <span style={{ ...styles.optIcon, color: m.color }}>{m.icon}</span>
              <div>
                <div style={styles.optLabel}>{m.label}</div>
                <div style={styles.optDesc}>{m.desc}</div>
              </div>
              {m.value === value && (
                <svg style={styles.check} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={m.color} strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { position: 'relative', flexShrink: 0 },
  trigger: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.4rem 0.6rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    background: 'var(--bg-elevated)',
    color: 'var(--text-secondary)',
    fontSize: '11px', fontWeight: 600,
    cursor: 'pointer', whiteSpace: 'nowrap',
    transition: 'border-color var(--dur-fast)',
  },
  dot: { width: 6, height: 6, borderRadius: '50%', flexShrink: 0 },
  label: { fontSize: '11px' },
  dropdown: {
    position: 'absolute', bottom: 'calc(100% + 12px)', left: 0,
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-lg)',
    padding: '0.4rem',
    display: 'flex', flexDirection: 'column', gap: '2px',
    zIndex: 9999, minWidth: 180,
    animation: 'fadeIn 0.15s var(--ease-out)',
  },
  option: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    padding: '0.5rem 0.6rem',
    borderRadius: 'var(--radius-md)',
    border: 'none', background: 'transparent',
    color: 'var(--text-primary)', cursor: 'pointer',
    textAlign: 'left', transition: 'background var(--dur-fast)',
  },
  optionActive: { background: 'var(--bg-active)' },
  optIcon: { fontSize: '0.9rem', flexShrink: 0, width: 18, textAlign: 'center' },
  optLabel: { fontSize: '11px', fontWeight: 600 },
  optDesc:  { fontSize: '9px', color: 'var(--text-muted)' },
  check: { marginLeft: 'auto', flexShrink: 0 },
};
