import React from 'react';
import { useTheme } from '../context/ThemeContext';

const OPTIONS = [
  { value: 'light',  label: 'Light',  icon: '🌞' },
  { value: 'dark',   label: 'Dark',   icon: '🌙' },
  { value: 'system', label: 'System', icon: '💻' },
];

export default function ThemeSwitcher({ compact = false }) {
  const { theme, setTheme } = useTheme();

  if (compact) {
    /* Icon-only cycling button when sidebar is collapsed */
    const current = OPTIONS.find(o => o.value === theme) || OPTIONS[1];
    const next    = OPTIONS[(OPTIONS.indexOf(current) + 1) % OPTIONS.length];
    return (
      <button
        style={styles.compactBtn}
        onClick={() => setTheme(next.value)}
        title={`Theme: ${current.label} — click to switch`}
      >
        {current.icon}
      </button>
    );
  }

  return (
    <div style={styles.segmented}>
      {OPTIONS.map(opt => (
        <button
          key={opt.value}
          style={{ ...styles.seg, ...(theme === opt.value ? styles.segActive : {}) }}
          onClick={() => setTheme(opt.value)}
          title={opt.label}
        >
          <span>{opt.icon}</span>
          <span style={styles.segLabel}>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

const styles = {
  segmented: {
    display: 'flex', borderRadius: 'var(--radius-md)',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    overflow: 'hidden', padding: '2px', gap: '2px',
  },
  seg: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '4px', padding: '5px 4px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 'var(--text-xs)', color: 'var(--text-muted)',
    fontWeight: 500, cursor: 'pointer',
    transition: 'background var(--dur-fast), color var(--dur-fast)',
    border: 'none', background: 'transparent',
  },
  segActive: {
    background: 'var(--bg-overlay)',
    color: 'var(--text-primary)',
    boxShadow: 'var(--shadow-sm)',
  },
  segLabel: { fontSize: '0.68rem', fontWeight: 600 },
  compactBtn: {
    width: '100%', height: 36, borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    cursor: 'pointer', fontSize: '1rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background var(--dur-fast)',
  },
};
