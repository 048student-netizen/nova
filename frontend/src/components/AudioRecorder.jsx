import React, { useEffect } from 'react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';

export default function AudioRecorder({ onReady, onClose }) {
  const {
    isRecording, hasRecording, status,
    startRecording, stopRecording,
    mediaBlobUrl, reset, getAudioFile,
    formattedDuration,
  } = useAudioRecorder();

  /* Auto-start recording on mount */
  useEffect(() => {
    const t = setTimeout(() => startRecording(), 300);
    return () => clearTimeout(t);
  }, [startRecording]);

  const handleSend = async () => {
    const file = await getAudioFile();
    if (file) onReady(file);
  };

  const handleRetry = () => { reset(); setTimeout(() => startRecording(), 200); };

  /* Waveform bars */
  const bars = Array.from({ length: 20 });

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <h3 style={styles.title}>Voice Message</h3>
          <button style={styles.closeBtn} onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Waveform animation */}
        <div style={styles.waveform}>
          {bars.map((_, i) => (
            <div key={i} style={{
              ...styles.waveBar,
              animationDelay: `${i * 60}ms`,
              animationPlayState: isRecording ? 'running' : 'paused',
              opacity: isRecording ? 1 : 0.3,
              height: `${20 + Math.sin(i * 0.8) * 18 + Math.random() * 10}px`,
            }} />
          ))}
        </div>

        {/* Mic icon + timer */}
        <div style={styles.micArea}>
          <div style={{ ...styles.micRing, ...(isRecording ? styles.micRingPulse : {}) }}>
            <div style={{ ...styles.micIcon, ...(isRecording ? styles.micIconActive : {}) }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8" y1="23" x2="16" y2="23"/>
              </svg>
            </div>
          </div>
          <div style={styles.timer}>{formattedDuration}</div>
          <p style={styles.statusText}>
            {isRecording   ? 'Recording… tap Stop when done'    :
             hasRecording  ? 'Recording complete — ready to send' :
             status === 'idle' ? 'Starting microphone…' : status}
          </p>
        </div>

        {/* Playback preview */}
        {hasRecording && mediaBlobUrl && (
          <audio controls src={mediaBlobUrl} style={styles.audio} />
        )}

        {/* Actions */}
        <div style={styles.actions}>
          {isRecording ? (
            <button style={{ ...styles.btn, ...styles.btnStop }} onClick={stopRecording}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
              </svg>
              Stop
            </button>
          ) : hasRecording ? (
            <>
              <button style={{ ...styles.btn, ...styles.btnSecondary }} onClick={handleRetry}>
                🔄 Re-record
              </button>
              <button style={{ ...styles.btn, ...styles.btnSend }} onClick={handleSend}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                Send Audio
              </button>
            </>
          ) : (
            <button style={{ ...styles.btn, ...styles.btnSecondary }} disabled>Starting…</button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 'var(--z-modal)',
    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    animation: 'fadeIn 0.2s var(--ease-out)',
  },
  modal: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    width: '100%', maxWidth: 420,
    padding: '1.8rem',
    boxShadow: 'var(--shadow-lg)',
    display: 'flex', flexDirection: 'column', gap: '1.4rem',
    animation: 'fadeIn 0.3s var(--ease-spring)',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' },
  closeBtn: {
    width: 32, height: 32, borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-hover)', color: 'var(--text-muted)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', border: 'none',
  },
  waveform: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 4, height: 60,
  },
  waveBar: {
    width: 4, borderRadius: 'var(--radius-full)',
    background: 'var(--accent)',
    animation: 'waveBar 0.8s ease-in-out infinite',
    minHeight: 4,
  },
  micArea: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem' },
  micRing: {
    width: 80, height: 80, borderRadius: '50%',
    border: '2px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'box-shadow var(--dur-normal)',
  },
  micRingPulse: { animation: 'recordPulse 1.5s ease-in-out infinite', borderColor: '#ef4444' },
  micIcon: {
    width: 60, height: 60, borderRadius: '50%',
    background: 'var(--bg-overlay)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-muted)',
    transition: 'background var(--dur-normal), color var(--dur-normal)',
  },
  micIconActive: { background: '#ef4444', color: '#fff' },
  timer: { fontSize: 'var(--text-2xl)', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' },
  statusText: { fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', textAlign: 'center' },
  audio: { width: '100%', borderRadius: 'var(--radius-md)' },
  actions: { display: 'flex', gap: '0.75rem', justifyContent: 'center' },
  btn: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.65rem 1.4rem', borderRadius: 'var(--radius-md)',
    fontWeight: 600, fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer',
  },
  btnStop:      { background: '#ef4444', color: '#fff' },
  btnSecondary: { background: 'var(--bg-overlay)', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
  btnSend:      { background: 'linear-gradient(135deg, #7c6af7, #a855f7)', color: '#fff', boxShadow: '0 2px 10px rgba(124,106,247,0.4)' },
};
