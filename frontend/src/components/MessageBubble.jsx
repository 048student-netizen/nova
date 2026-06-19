import React from 'react';

const PROVIDER_META = {
  gemini:    { label: 'Gemini',    color: '#4285f4', bg: 'rgba(66,133,244,0.12)',  icon: '✦' },
  openai:    { label: 'OpenAI',    color: '#10a37f', bg: 'rgba(16,163,127,0.12)', icon: '◈' },
  anthropic: { label: 'Anthropic', color: '#d97706', bg: 'rgba(217,119,6,0.12)',  icon: '◆' },
  error:     { label: 'Error',     color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   icon: '⚠' },
};

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const meta   = PROVIDER_META[message.provider] || null;

  return (
    <div style={{ ...styles.row, ...(isUser ? styles.rowUser : styles.rowAI) }}>
      {/* AI avatar */}
      {!isUser && (
        <div style={styles.aiAvatar}>
          <svg width="16" height="16" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="14" fill="url(#mblg)" />
            <circle cx="14" cy="14" r="3" fill="white" />
            <defs>
              <linearGradient id="mblg" x1="0" y1="0" x2="28" y2="28">
                <stop stopColor="#7c6af7"/><stop offset="1" stopColor="#a855f7"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', maxWidth: '75%', minWidth: 60 }}>
        {/* Bubble */}
        <div style={isUser ? styles.userBubble : styles.aiBubble}>
          {/* Attachment indicators */}
          {message.has_image && (
            <div style={styles.attachBadge}>📷 Image attached</div>
          )}
          {message.has_audio && (
            <div style={styles.attachBadge}>🎙️ Audio attached</div>
          )}
          {/* Message text */}
          <div style={styles.messageText}
            dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
          />
        </div>

        {/* Provider badge + reason */}
        {!isUser && meta && meta.label !== 'Error' && (
          <div style={styles.badgeRow}>
            <span style={{ ...styles.providerBadge, color: meta.color, background: meta.bg }}>
              <span>{meta.icon}</span> {meta.label}
            </span>
            {message.reason && (
              <span style={styles.reason}>{message.reason}</span>
            )}
          </div>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div style={styles.userAvatar}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
      )}
    </div>
  );
}

/* Simple markdown-like formatter */
function formatMessage(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:var(--bg-elevated);padding:1px 5px;border-radius:4px;font-size:0.88em">$1</code>')
    .replace(/\n/g, '<br/>');
}

const styles = {
  row: {
    display: 'flex', alignItems: 'flex-end', gap: '0.65rem',
    animation: 'fadeIn 0.3s var(--ease-out)',
  },
  rowUser: { flexDirection: 'row-reverse' },
  rowAI:   { flexDirection: 'row' },

  aiAvatar: {
    flexShrink: 0, width: 30, height: 30, borderRadius: '50%',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: 'var(--shadow-sm)',
  },
  userAvatar: {
    flexShrink: 0, width: 30, height: 30, borderRadius: '50%',
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  userBubble: {
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    color: '#fff',
    padding: '0.7rem 1rem',
    borderRadius: 'var(--radius-lg)',
    borderBottomRightRadius: 4,
    boxShadow: '0 2px 12px rgba(124,106,247,0.3)',
    wordBreak: 'break-word',
  },
  aiBubble: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    padding: '0.7rem 1rem',
    borderRadius: 'var(--radius-lg)',
    borderBottomLeftRadius: 4,
    boxShadow: 'var(--shadow-sm)',
    wordBreak: 'break-word',
  },

  messageText: {
    fontSize: 'var(--text-base)', lineHeight: 1.65,
  },
  attachBadge: {
    fontSize: 'var(--text-xs)', opacity: 0.75,
    marginBottom: '0.4rem',
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 'var(--radius-sm)',
    padding: '2px 8px',
    display: 'inline-block',
  },
  badgeRow: {
    display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap',
  },
  providerBadge: {
    display: 'inline-flex', alignItems: 'center', gap: '3px',
    fontSize: 'var(--text-xs)', fontWeight: 600,
    padding: '2px 8px', borderRadius: 'var(--radius-full)',
  },
  reason: {
    fontSize: 'var(--text-xs)', color: 'var(--text-muted)',
    fontStyle: 'italic',
  },
};
