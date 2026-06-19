import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

const SUGGESTIONS = [
  { icon: '🌐', text: 'Translate a paragraph to Urdu' },
  { icon: '📷', text: 'Analyze an image from your camera' },
  { icon: '🎙️', text: 'Record a voice message' },
  { icon: '💡', text: 'Explain a complex topic in detail' },
];

export default function ChatWindow({ messages, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const isEmpty = messages.length === 0;

  return (
    <div style={styles.root}>
      {isEmpty ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyLogo}>
            <svg width="56" height="56" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="14" fill="url(#cwlg)" />
              <path d="M8 14c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6z" fill="rgba(255,255,255,0.2)" />
              <circle cx="14" cy="14" r="3.5" fill="white" />
              <defs>
                <linearGradient id="cwlg" x1="0" y1="0" x2="28" y2="28">
                  <stop stopColor="#7c6af7"/><stop offset="1" stopColor="#a855f7"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2 style={styles.emptyTitle}>Hello, I'm NOVA</h2>
          <p style={styles.emptyDesc}>
            Your multimodal AI assistant. I understand English, Urdu, and Roman Urdu.<br />
            Send text, images, audio, or files — I handle it all.
          </p>
          <div style={styles.suggestions}>
            {SUGGESTIONS.map((s, i) => (
              <div key={i} style={styles.suggestionCard}>
                <span style={styles.suggestionIcon}>{s.icon}</span>
                <span style={styles.suggestionText}>{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={styles.messages}>
          {messages.map((msg, i) => (
            <MessageBubble key={msg.id || i} message={msg} />
          ))}

          {loading && (
            <div style={styles.typingRow}>
              <div style={styles.typingBubble}>
                <div style={styles.typingDots}>
                  <span style={{ ...styles.dot, animationDelay: '0ms' }} />
                  <span style={{ ...styles.dot, animationDelay: '160ms' }} />
                  <span style={{ ...styles.dot, animationDelay: '320ms' }} />
                </div>
              </div>
              <span style={styles.typingLabel}>NOVA is thinking…</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}

const styles = {
  root: {
    flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
    padding: '0 0 0.5rem',
  },
  emptyState: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '3rem 2rem', textAlign: 'center',
    animation: 'fadeIn 0.6s var(--ease-out)',
  },
  emptyLogo: {
    width: 80, height: 80, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg-elevated)',
    boxShadow: 'var(--shadow-glow)',
    marginBottom: '1.4rem',
  },
  emptyTitle: {
    fontSize: 'var(--text-2xl)', fontWeight: 700,
    color: 'var(--text-primary)', marginBottom: '0.6rem',
  },
  emptyDesc: {
    fontSize: 'var(--text-sm)', color: 'var(--text-secondary)',
    lineHeight: 1.7, maxWidth: 480, marginBottom: '2rem',
  },
  suggestions: {
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '0.75rem', maxWidth: 480,
  },
  suggestionCard: {
    display: 'flex', alignItems: 'center', gap: '0.7rem',
    padding: '0.85rem 1rem',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    cursor: 'default', textAlign: 'left',
  },
  suggestionIcon: { fontSize: '1.2rem', flexShrink: 0 },
  suggestionText: { fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' },
  messages: {
    display: 'flex', flexDirection: 'column', gap: '0.5rem',
    padding: '1.5rem 1.5rem 1rem',
    maxWidth: 860, width: '100%', margin: '0 auto',
    boxSizing: 'border-box',
  },
  typingRow: {
    display: 'flex', alignItems: 'center', gap: '0.75rem',
    padding: '0.3rem 0',
    animation: 'fadeIn 0.3s var(--ease-out)',
  },
  typingBubble: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    borderBottomLeftRadius: 4,
    padding: '0.65rem 1rem',
    display: 'flex', alignItems: 'center',
  },
  typingDots: { display: 'flex', gap: 5, alignItems: 'center' },
  dot: {
    width: 7, height: 7, borderRadius: '50%',
    background: 'var(--accent)',
    display: 'inline-block',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
  typingLabel: { fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
};
