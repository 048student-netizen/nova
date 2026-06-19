import React, { useState, useRef } from 'react';
import ModelSelector  from './ModelSelector';
import AudioRecorder  from './AudioRecorder';
import CameraCapture  from './CameraCapture';

export default function InputBar({ onSend, disabled }) {
  const [text, setText]         = useState('');
  const [model, setModel]       = useState('auto');
  const [attachedImg, setAttachedImg] = useState(null);  // { file, url }
  const [attachedAudio, setAttachedAudio] = useState(null);
  const [attachedDoc, setAttachedDoc]     = useState(null);

  const [showAudio, setShowAudio]   = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  const textRef  = useRef(null);
  const fileRef  = useRef(null);

  /* Auto-resize textarea */
  const handleTextChange = (e) => {
    setText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 180) + 'px';
  };

  const canSend = !disabled && (text.trim() || attachedImg || attachedAudio || attachedDoc);

  const handleSend = () => {
    if (!canSend) return;
    onSend({
      text: text.trim(),
      model,
      imageFile: attachedImg?.file || null,
      audioFile: attachedAudio?.file || null,
      docFile:   attachedDoc?.file || null,
    });
    setText('');
    setAttachedImg(null);
    setAttachedAudio(null);
    setAttachedDoc(null);
    if (textRef.current) textRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  /* File picker handler */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith('image/')) setAttachedImg({ file, url });
    else if (file.type.startsWith('audio/')) setAttachedAudio({ file, url, name: file.name });
    else setAttachedDoc({ file, url, name: file.name });
    e.target.value = '';
  };

  /* Audio recorded from mic */
  const handleAudioReady = (audioFile) => {
    const url = URL.createObjectURL(audioFile);
    setAttachedAudio({ file: audioFile, url, name: 'Recording' });
    setShowAudio(false);
  };

  /* Image snapped from camera */
  const handleImageReady = (imageFile) => {
    const url = URL.createObjectURL(imageFile);
    setAttachedImg({ file: imageFile, url });
    setShowCamera(false);
  };

  return (
    <>
      {/* Modals */}
      {showAudio  && <AudioRecorder onReady={handleAudioReady} onClose={() => setShowAudio(false)} />}
      {showCamera && <CameraCapture onReady={handleImageReady} onClose={() => setShowCamera(false)} />}

      <div style={styles.wrapper}>
        <div style={styles.bar}>
          {/* Attachment Previews */}
          {(attachedImg || attachedAudio || attachedDoc) && (
            <div style={styles.previews}>
              {attachedImg && (
                <div style={styles.previewItem}>
                  <img src={attachedImg.url} alt="attached" style={styles.previewImg} />
                  <button style={styles.removeBtn} onClick={() => setAttachedImg(null)}>✕</button>
                </div>
              )}
              {attachedAudio && (
                <div style={{ ...styles.previewItem, ...styles.previewAudio }}>
                  <span>🎙️</span>
                  <span style={styles.previewName}>{attachedAudio.name}</span>
                  <button style={styles.removeBtn} onClick={() => setAttachedAudio(null)}>✕</button>
                </div>
              )}
              {attachedDoc && (
                <div style={{ ...styles.previewItem, ...styles.previewAudio }}>
                  <span>📄</span>
                  <span style={styles.previewName}>{attachedDoc.name}</span>
                  <button style={styles.removeBtn} onClick={() => setAttachedDoc(null)}>✕</button>
                </div>
              )}
            </div>
          )}

          {/* Text area row */}
          <div style={styles.inputRow}>
            <textarea
              ref={textRef}
              rows={1}
              placeholder="Message NOVA… (Shift+Enter for newline)"
              style={styles.textarea}
              value={text}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              disabled={disabled}
            />
          </div>

          {/* Actions row */}
          <div style={styles.actions}>
            {/* Left tools */}
            <div style={styles.tools}>
              {/* Attach file */}
              <button style={styles.toolBtn} title="Attach file (image / audio / doc)" onClick={() => fileRef.current?.click()}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                </svg>
              </button>
              <input ref={fileRef} type="file" style={{ display: 'none' }}
                accept="image/*,audio/*,.pdf,.txt,.doc,.docx"
                onChange={handleFileChange} />

              {/* Microphone */}
              <button
                style={styles.toolBtn}
                title="Record voice message"
                onClick={() => setShowAudio(true)}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>
                  <line x1="8" y1="23" x2="16" y2="23"/>
                </svg>
              </button>

              {/* Camera */}
              <button
                style={styles.toolBtn}
                title="Take a photo"
                onClick={() => setShowCamera(true)}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </button>
            </div>

            {/* Right: model selector + send */}
            <div style={styles.rightTools}>
              <ModelSelector value={model} onChange={setModel} />
              <button
                style={{ ...styles.sendBtn, ...(canSend ? styles.sendBtnActive : styles.sendBtnDisabled) }}
                onClick={handleSend}
                disabled={!canSend}
                title="Send message"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <p style={styles.hint}>NOVA may make mistakes. Verify important information.</p>
      </div>
    </>
  );
}

const styles = {
  wrapper: {
    padding: '0.75rem 1.5rem 1rem',
    flexShrink: 0,
    maxWidth: 860, width: '100%', margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative', zIndex: 100,
  },
  bar: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius-xl)',
    overflow: 'visible',
    boxShadow: 'var(--shadow-md)',
    transition: 'border-color var(--dur-fast)',
  },
  previews: {
    display: 'flex', flexWrap: 'wrap', gap: '0.5rem',
    padding: '0.75rem 1rem 0',
  },
  previewItem: {
    position: 'relative', display: 'inline-flex', alignItems: 'center',
    borderRadius: 'var(--radius-sm)', overflow: 'hidden',
  },
  previewImg: {
    width: 56, height: 56, objectFit: 'cover', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
  },
  previewAudio: {
    gap: '0.4rem', padding: '0.3rem 0.6rem',
    background: 'var(--bg-overlay)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
  },
  previewName: { fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  removeBtn: {
    position: 'absolute', top: -4, right: -4,
    width: 16, height: 16, borderRadius: '50%',
    background: '#ef4444', color: '#fff',
    border: 'none', cursor: 'pointer', fontSize: '0.6rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  inputRow: { padding: '0.75rem 1rem 0' },
  textarea: {
    width: '100%', resize: 'none', border: 'none', outline: 'none',
    background: 'transparent', color: 'var(--text-primary)',
    fontSize: 'var(--text-base)', lineHeight: 1.6,
    fontFamily: 'var(--font-sans)',
    maxHeight: 180, overflowY: 'auto',
  },
  actions: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0.45rem 0.75rem 0.6rem',
    gap: '0.5rem',
  },
  tools: { display: 'flex', gap: '4px' },
  rightTools: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  toolBtn: {
    width: 34, height: 34, borderRadius: 'var(--radius-sm)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-muted)', background: 'transparent',
    border: 'none', cursor: 'pointer',
    transition: 'background var(--dur-fast), color var(--dur-fast)',
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: 'var(--radius-md)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: 'none', cursor: 'pointer',
    transition: 'opacity var(--dur-fast), transform var(--dur-fast)',
  },
  sendBtnActive: {
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    color: '#fff', boxShadow: '0 2px 10px rgba(124,106,247,0.4)',
  },
  sendBtnDisabled: { background: 'var(--bg-overlay)', color: 'var(--text-muted)', cursor: 'not-allowed' },
  hint: {
    textAlign: 'center', fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)', marginTop: '0.4rem',
  },
};
