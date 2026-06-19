import React, { useState } from 'react';
import Webcam from 'react-webcam';
import { useWebcam } from '../hooks/useWebcam';

export default function CameraCapture({ onReady, onClose }) {
  const { webcamRef, capture, imgSrc, reset, getImageFile, mirrored, setMirrored } = useWebcam();
  const [error, setError] = useState('');

  const handleSnap = () => {
    const src = capture();
    if (!src) setError('Could not capture. Try again.');
  };

  const handleSend = () => {
    const file = getImageFile();
    if (file) onReady(file);
  };

  const handleRetake = () => { reset(); setError(''); };

  const videoConstraints = { width: 1280, height: 720, facingMode: 'user' };

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <h3 style={styles.title}>Take a Photo</h3>
          <div style={styles.headerRight}>
            <button
              style={{ ...styles.headerBtn, ...(mirrored ? styles.headerBtnActive : {}) }}
              onClick={() => setMirrored(v => !v)}
              title="Toggle mirror"
            >
              ↔ Mirror
            </button>
            <button style={styles.closeBtn} onClick={onClose}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Viewfinder */}
        <div style={styles.viewfinder}>
          {!imgSrc ? (
            <>
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                mirrored={mirrored}
                style={styles.webcam}
                onUserMediaError={() => setError('Camera access denied. Please allow camera permissions.')}
              />
              {/* Crosshair overlay */}
              <div style={styles.crosshair}>
                <div style={{ ...styles.corner, top: 8, left: 8, borderTopWidth: 2, borderLeftWidth: 2 }} />
                <div style={{ ...styles.corner, top: 8, right: 8, borderTopWidth: 2, borderRightWidth: 2 }} />
                <div style={{ ...styles.corner, bottom: 8, left: 8, borderBottomWidth: 2, borderLeftWidth: 2 }} />
                <div style={{ ...styles.corner, bottom: 8, right: 8, borderBottomWidth: 2, borderRightWidth: 2 }} />
              </div>
            </>
          ) : (
            <img src={imgSrc} alt="snapshot" style={styles.snapshot} />
          )}
          {error && <div style={styles.errorBanner}>{error}</div>}
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          {!imgSrc ? (
            <button style={{ ...styles.btn, ...styles.btnSnap }} onClick={handleSnap}>
              <div style={styles.snapInner} />
              Capture
            </button>
          ) : (
            <>
              <button style={{ ...styles.btn, ...styles.btnSecondary }} onClick={handleRetake}>
                🔄 Retake
              </button>
              <button style={{ ...styles.btn, ...styles.btnSend }} onClick={handleSend}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                Send Photo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 'var(--z-modal)',
    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    animation: 'fadeIn 0.2s var(--ease-out)',
  },
  modal: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    width: '100%', maxWidth: 560,
    boxShadow: 'var(--shadow-lg)',
    overflow: 'hidden',
    animation: 'fadeIn 0.3s var(--ease-spring)',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '1rem 1.2rem',
    borderBottom: '1px solid var(--border)',
  },
  title: { fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' },
  headerRight: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  headerBtn: {
    padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-sm)',
    fontSize: 'var(--text-xs)', fontWeight: 600,
    border: '1px solid var(--border)', background: 'transparent',
    color: 'var(--text-muted)', cursor: 'pointer',
  },
  headerBtnActive: { background: 'var(--bg-active)', color: 'var(--accent)', borderColor: 'var(--accent)' },
  closeBtn: {
    width: 32, height: 32, borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-hover)', color: 'var(--text-muted)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', border: 'none',
  },
  viewfinder: {
    position: 'relative', background: '#000',
    lineHeight: 0, maxHeight: 360, overflow: 'hidden',
  },
  webcam: { width: '100%', display: 'block', maxHeight: 360, objectFit: 'cover' },
  snapshot: { width: '100%', display: 'block', maxHeight: 360, objectFit: 'cover' },
  crosshair: { position: 'absolute', inset: 0, pointerEvents: 'none' },
  corner: {
    position: 'absolute', width: 24, height: 24,
    borderColor: 'rgba(255,255,255,0.8)',
    borderStyle: 'solid', borderWidth: 0,
  },
  errorBanner: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    background: 'rgba(239,68,68,0.9)', color: '#fff',
    fontSize: 'var(--text-sm)', padding: '0.6rem 1rem', textAlign: 'center',
  },
  actions: {
    display: 'flex', gap: '0.75rem', justifyContent: 'center',
    padding: '1.2rem',
  },
  btn: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.65rem 1.4rem', borderRadius: 'var(--radius-md)',
    fontWeight: 600, fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer',
  },
  btnSnap: {
    background: '#fff', color: '#000',
    gap: '0.6rem',
    boxShadow: '0 0 0 3px rgba(255,255,255,0.3)',
  },
  snapInner: {
    width: 16, height: 16, borderRadius: '50%',
    background: '#ef4444', flexShrink: 0,
  },
  btnSecondary: { background: 'var(--bg-overlay)', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
  btnSend:      { background: 'linear-gradient(135deg, #7c6af7, #a855f7)', color: '#fff', boxShadow: '0 2px 10px rgba(124,106,247,0.4)' },
};
