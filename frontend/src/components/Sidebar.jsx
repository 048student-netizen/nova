import React, { useState } from 'react';
import { useAuth }        from '../context/AuthContext';
import ThemeSwitcher      from './ThemeSwitcher';
import { formatDistanceToNow } from 'date-fns';

export default function Sidebar({ chats, activeChatId, isOpen, onToggle, onNewChat, onSelectChat, onDeleteChat }) {
  const { user, logout } = useAuth();
  const [hoverId, setHoverId]       = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    await onDeleteChat(id);
    setDeletingId(null);
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <aside style={{ ...styles.sidebar, width: isOpen ? 'var(--sidebar-open)' : 'var(--sidebar-closed)' }}>
      {/* ── Toggle Button ── */}
      <button style={styles.toggleBtn} onClick={onToggle} title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {isOpen
            ? <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 5 5 12 12 19"/></>
            : <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 19 19 12 12 5"/></>
          }
        </svg>
      </button>

      {/* ── Logo ── */}
      <div style={styles.logoRow}>
        <div style={styles.logoIcon}>
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="14" fill="url(#sblg)" />
            <circle cx="14" cy="14" r="3" fill="white" />
            <defs>
              <linearGradient id="sblg" x1="0" y1="0" x2="28" y2="28">
                <stop stopColor="#7c6af7"/><stop offset="1" stopColor="#a855f7"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        {isOpen && <span style={styles.logoText}>NOVA</span>}
      </div>

      {/* ── New Chat ── */}
      <button style={styles.newChatBtn} onClick={onNewChat} title="New Chat">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        {isOpen && <span>New Chat</span>}
      </button>

      {/* ── Chat List ── */}
      <div style={styles.chatList}>
        {isOpen && chats.length === 0 && (
          <p style={styles.emptyHint}>No conversations yet.<br/>Start a new chat!</p>
        )}
        {chats.map(chat => (
          <div
            key={chat.id}
            style={{
              ...styles.chatItem,
              ...(activeChatId === chat.id ? styles.chatItemActive : {}),
              ...(hoverId === chat.id && activeChatId !== chat.id ? styles.chatItemHover : {}),
            }}
            onClick={() => onSelectChat(chat.id)}
            onMouseEnter={() => setHoverId(chat.id)}
            onMouseLeave={() => setHoverId(null)}
            title={chat.title}
          >
            {/* Chat icon */}
            <div style={styles.chatIcon}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>

            {isOpen && (
              <div style={styles.chatMeta}>
                <span style={styles.chatTitle}>{chat.title || 'New Chat'}</span>
                <span style={styles.chatTime}>
                  {formatDistanceToNow(new Date(chat.updated_at || chat.created_at || Date.now()), { addSuffix: true })}
                </span>
              </div>
            )}

            {isOpen && hoverId === chat.id && (
              <button
                style={styles.deleteBtn}
                onClick={e => handleDelete(e, chat.id)}
                title="Delete chat"
                disabled={deletingId === chat.id}
              >
                {deletingId === chat.id
                  ? <span style={styles.miniSpinner} />
                  : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
                    </svg>
                }
              </button>
            )}
          </div>
        ))}
      </div>

      {/* ── Footer ── */}
      <div style={styles.footer}>
        <ThemeSwitcher compact={!isOpen} />

        <div style={styles.userRow}>
          <div style={styles.avatar}>{initials}</div>
          {isOpen && (
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user?.name}</span>
              <span style={styles.userEmail}>{user?.email}</span>
            </div>
          )}
          {isOpen && (
            <button style={styles.logoutBtn} onClick={logout} title="Sign out">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    position: 'fixed', top: 0, left: 0, height: '100vh',
    background: 'var(--bg-surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column',
    transition: 'width var(--dur-slow) var(--ease-out)',
    zIndex: 'var(--z-sidebar)',
    overflow: 'visible',
  },
  toggleBtn: {
    position: 'absolute', top: '1.2rem', right: '12px',
    width: 28, height: 28, borderRadius: '50%',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: 'var(--text-secondary)',
    zIndex: 10, boxShadow: 'var(--shadow-sm)',
    transition: 'background var(--dur-fast), color var(--dur-fast)',
  },
  logoRow: {
    display: 'flex', alignItems: 'center', gap: '0.65rem',
    padding: '1.2rem 1.1rem 0.6rem',
    minHeight: 56, overflow: 'hidden',
  },
  logoIcon: {
    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: 'var(--shadow-glow)',
  },
  logoText: {
    fontSize: 'var(--text-lg)', fontWeight: 800,
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    letterSpacing: '0.08em', whiteSpace: 'nowrap',
  },
  newChatBtn: {
    margin: '0.5rem 0.75rem',
    padding: '0.6rem 0.9rem',
    borderRadius: 'var(--radius-md)',
    background: 'var(--accent-subtle)',
    border: '1px solid var(--accent-glow)',
    color: 'var(--accent)',
    fontWeight: 600, fontSize: 'var(--text-sm)',
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    cursor: 'pointer', whiteSpace: 'nowrap',
    transition: 'background var(--dur-fast)',
  },
  chatList: {
    flex: 1, overflowY: 'auto', padding: '0.4rem 0.5rem',
    display: 'flex', flexDirection: 'column', gap: '2px',
  },
  emptyHint: {
    textAlign: 'center', color: 'var(--text-muted)',
    fontSize: 'var(--text-xs)', padding: '2rem 1rem', lineHeight: 1.6,
  },
  chatItem: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    padding: '0.6rem 0.75rem',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer', position: 'relative',
    transition: 'background var(--dur-fast)',
    minHeight: 44,
  },
  chatItemHover: { background: 'var(--bg-hover)' },
  chatItemActive: { background: 'var(--bg-active)' },
  chatIcon: {
    flexShrink: 0, width: 28, height: 28,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-elevated)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-muted)',
  },
  chatMeta: {
    flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px',
  },
  chatTitle: {
    fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  chatTime: { fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
  deleteBtn: {
    flexShrink: 0, width: 24, height: 24,
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(239,68,68,0.12)', border: 'none',
    color: '#f87171', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background var(--dur-fast)',
  },
  miniSpinner: {
    width: 10, height: 10, border: '1.5px solid rgba(248,113,113,0.3)',
    borderTopColor: '#f87171', borderRadius: '50%',
    display: 'inline-block', animation: 'spin 0.7s linear infinite',
  },
  footer: {
    padding: '0.75rem 0.75rem',
    borderTop: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', gap: '0.6rem',
  },
  userRow: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    padding: '0.4rem 0.3rem', borderRadius: 'var(--radius-md)',
  },
  avatar: {
    flexShrink: 0, width: 34, height: 34, borderRadius: '50%',
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    color: '#fff', fontWeight: 700, fontSize: 'var(--text-xs)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  userInfo: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px' },
  userName: {
    fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  userEmail: {
    fontSize: 'var(--text-xs)', color: 'var(--text-muted)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  logoutBtn: {
    flexShrink: 0, width: 30, height: 30, borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-hover)', color: 'var(--text-muted)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', border: '1px solid var(--border)',
    transition: 'color var(--dur-fast), background var(--dur-fast)',
  },
};
