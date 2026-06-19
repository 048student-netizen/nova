import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true); setError('');
    try {
      await login(email.trim(), password);
      navigate('/chat');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.root}>
      {/* Animated background orbs */}
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.orb3} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="14" fill="url(#lg1)" />
              <path d="M8 14c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6z" fill="rgba(255,255,255,0.2)" />
              <circle cx="14" cy="14" r="3" fill="white" />
              <defs>
                <linearGradient id="lg1" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7c6af7" /><stop offset="1" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span style={styles.logoText}>NOVA</span>
        </div>

        <h1 style={styles.heading}>Welcome back</h1>
        <p style={styles.sub}>Sign in to continue your conversations</p>

        {error && <div style={styles.errorBanner}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label} htmlFor="login-email">Email</label>
            <input
              id="login-email" type="email" autoComplete="email"
              style={styles.input} placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label} htmlFor="login-password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password" type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                style={{ ...styles.input, paddingRight: '2.8rem' }}
                placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)}
              />
              <button type="button" style={styles.eyeBtn}
                onClick={() => setShowPass(v => !v)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? <span style={styles.spinner} /> : 'Sign In'}
          </button>
        </form>

        <p style={styles.switchText}>
          Don't have an account?{' '}
          <Link to="/signup" style={styles.link}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', position: 'relative', overflow: 'hidden',
    background: 'var(--bg-base)',
  },
  orb1: {
    position: 'absolute', width: 480, height: 480, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,106,247,0.25) 0%, transparent 70%)',
    top: '-120px', left: '-120px', pointerEvents: 'none',
  },
  orb2: {
    position: 'absolute', width: 360, height: 360, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(168,85,247,0.20) 0%, transparent 70%)',
    bottom: '-80px', right: '-80px', pointerEvents: 'none',
  },
  orb3: {
    position: 'absolute', width: 280, height: 280, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(16,163,127,0.15) 0%, transparent 70%)',
    bottom: '30%', left: '60%', pointerEvents: 'none',
  },
  card: {
    position: 'relative', zIndex: 1,
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(24px)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-xl)',
    padding: '2.5rem 2.2rem',
    width: '100%', maxWidth: 420,
    boxShadow: 'var(--shadow-lg)',
    animation: 'fadeIn 0.5s var(--ease-out)',
  },
  logoWrap: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    marginBottom: '1.6rem',
  },
  logoIcon: {
    width: 40, height: 40, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: 'var(--shadow-glow)',
  },
  logoText: {
    fontSize: 'var(--text-xl)', fontWeight: 800,
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    letterSpacing: '0.08em',
  },
  heading: {
    fontSize: 'var(--text-2xl)', fontWeight: 700,
    color: 'var(--text-primary)', marginBottom: '0.4rem',
  },
  sub: { fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: '1.6rem' },
  errorBanner: {
    background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 'var(--radius-md)', padding: '0.65rem 1rem',
    fontSize: 'var(--text-sm)', color: '#f87171', marginBottom: '1rem',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '1.1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: { fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)' },
  input: {
    padding: '0.75rem 1rem', fontSize: 'var(--text-base)',
    borderRadius: 'var(--radius-md)', width: '100%',
    background: 'var(--input-bg)', border: '1px solid var(--input-border)',
    color: 'var(--text-primary)',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  eyeBtn: {
    position: 'absolute', right: '0.8rem', top: '50%',
    transform: 'translateY(-50%)', background: 'none', border: 'none',
    cursor: 'pointer', fontSize: '1rem', padding: '0.2rem',
    color: 'var(--text-muted)',
  },
  btn: {
    marginTop: '0.4rem',
    padding: '0.85rem',
    borderRadius: 'var(--radius-md)',
    background: 'linear-gradient(135deg, #7c6af7, #a855f7)',
    color: '#fff', fontWeight: 600, fontSize: 'var(--text-base)',
    border: 'none', cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(124,106,247,0.4)',
    transition: 'opacity 0.15s, transform 0.15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: 48,
  },
  spinner: {
    width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    display: 'inline-block', animation: 'spin 0.7s linear infinite',
  },
  switchText: { textAlign: 'center', marginTop: '1.4rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' },
  link: { color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' },
};
