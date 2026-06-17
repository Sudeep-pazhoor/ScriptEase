import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/auth/register', { username, email, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2200);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.root}>
        <div style={styles.center}>
          <div style={styles.successCard}>
            <div style={styles.successIcon}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h2 style={styles.successTitle}>Welcome to ScriptEase</h2>
            <p style={styles.successText}>Account created. Redirecting to login...</p>
            <div style={styles.progressBar}><div style={styles.progressFill}></div></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Film-strip decorations — fixed position, no scroll */}
      <FilmStrip side="left" />
      <FilmStrip side="right" />

      {/* Right panel — form */}
      <div style={styles.centerPanel}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <div style={{ width: 42, height: 42, background: 'rgba(212,160,23,0.12)', border: '1px solid rgba(212,160,23,0.25)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ClapperSVG />
          </div>
          <span style={{ fontFamily: "'Bebas Neue', 'Inter', sans-serif", fontSize: 26, fontWeight: 400, letterSpacing: 4, color: '#f5c842' }}>ScriptEase</span>
        </div>

        {/* Form card */}
        <div style={styles.formContainer}>
          <div style={styles.formHeader}>
            <h1 style={styles.formTitle}>Create Account</h1>
            <p style={styles.formSub}>Join thousands of professional screenwriters</p>
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <Field label="Username" icon="user" value={username} onChange={setUsername}
              placeholder="yourname" type="text" min={3} disabled={loading} />
            <Field label="Email Address" icon="mail" value={email} onChange={setEmail}
              placeholder="you@studio.com" type="email" disabled={loading} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Field label="Password" icon="lock" value={password} onChange={setPassword}
                placeholder="Min 6 chars" type="password" min={6} disabled={loading} />
              <Field label="Confirm Password" icon="lock" value={confirmPassword} onChange={setConfirmPassword}
                placeholder="Repeat password" type="password" disabled={loading} />
            </div>

            <button type="submit" style={{...styles.submitBtn, ...(loading ? styles.submitDisabled : {})}} disabled={loading}>
              {loading ? <LoadingRow label="Creating account..." /> : 'Create Account'}
            </button>
          </form>

          <div style={styles.signinRow}>
            Already have an account?{' '}
            <Link to="/login" style={styles.signinLink}>Sign in →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ── */
function FilmStrip({ side }) {
  const frames = Array.from({ length: 14 });
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      bottom: 0,
      [side]: 0,
      width: 36,
      background: '#0a0c10',
      borderRight: side === 'left' ? '1px solid #1f2430' : 'none',
      borderLeft: side === 'right' ? '1px solid #1f2430' : 'none',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
      overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 4px', position: 'absolute', top: 0, bottom: 0, left: 0, width: 10 }}>
        {frames.map((_, i) => <div key={i} style={{ width: 6, height: 10, background: '#1a1e26', borderRadius: 2, flexShrink: 0 }}></div>)}
      </div>
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 12, right: 0, display: 'flex', flexDirection: 'column', gap: 3, padding: '6px 0', overflow: 'hidden' }}>
        {frames.map((_, i) => (
          <div key={i} style={{
            flex: 1, minHeight: 28, borderRadius: 2,
            opacity: 0.12 + (i % 3) * 0.06,
            background: ['#f5c842','#e63946','#00c2c7','#a78bfa','#4ade80','#fb923c'][i % 6],
          }}></div>
        ))}
      </div>
    </div>
  );
}

function Field({ label, icon, value, onChange, placeholder, type, min, disabled }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={styles.label}>{label}</label>
      <div style={{ position: 'relative' }}>
        <span style={styles.inputIcon}><FieldIcon name={icon} /></span>
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          required
          disabled={disabled}
          minLength={min}
          style={styles.input}
        />
      </div>
    </div>
  );
}

function FieldIcon({ name }) {
  if (name === 'user') return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  );
  if (name === 'mail') return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  );
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}

function LoadingRow({ label }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <span style={styles.spinner}></span>{label}
    </span>
  );
}

function ClapperSVG() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="9" width="20" height="13" rx="2" fill="#d4a017" opacity="0.9"/>
      <path d="M2 9 L22 9 L22 7 L2 7 Z" fill="#f5c842"/>
      <line x1="7" y1="7" x2="5" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="12" y1="7" x2="10" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="17" y1="7" x2="15" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
    </svg>
  );
}

const FEATURES = [
  { title: 'Professional Script Editor', desc: 'Industry-standard screenplay formatting with real-time preview' },
  { title: 'Scene & Storyboard Manager', desc: 'Visualize every shot before calling action' },
  { title: 'Cast & Crew Database', desc: 'Organize your entire production team in one place' },
  { title: 'Budget & Schedule Tracking', desc: 'Keep your production on time and on budget' },
  { title: 'Multi-language Support', desc: 'Write in English, Malayalam, Hindi and more' },
];

const styles = {
  root: {
    minHeight: '100vh',
    height: '100vh',
    background: '#080a0d',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: '20px',
    color: '#f0f2f8',
  },
  center: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' },
  successCard: {
    textAlign: 'center', padding: '60px 40px',
    background: '#111318', border: '1px solid #252b37', borderRadius: 16,
    maxWidth: 380, width: '100%',
  },
  successIcon: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'rgba(245,200,66,0.1)', border: '1px solid rgba(245,200,66,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 24px',
  },
  successTitle: { fontSize: 22, fontWeight: 700, color: '#f0f2f8', marginBottom: 10 },
  successText: { fontSize: 14, color: '#555e72', marginBottom: 24 },
  progressBar: { height: 3, background: '#1f2430', borderRadius: 2, overflow: 'hidden' },
  progressFill: {
    height: '100%', background: '#d4a017', borderRadius: 2, width: '0%',
    animation: 'progressAnim 2.2s ease-out forwards',
  },
  // Center panel
  centerPanel: {
    width: '100%',
    maxWidth: 480,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  formContainer: {
    background: '#111318',
    border: '1px solid #252b37',
    borderRadius: 14,
    padding: '32px 36px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.8)',
  },
  formHeader: { marginBottom: 20, textAlign: 'center' },
  formTitle: { fontSize: 22, fontWeight: 800, color: '#f0f2f8', letterSpacing: '-0.3px', margin: 0 },
  formSub: { fontSize: 13, color: '#555e72', marginTop: 6 },
  errorBox: {
    background: 'rgba(230,57,70,0.1)', border: '1px solid rgba(230,57,70,0.3)',
    color: '#e63946', padding: '10px 14px', borderRadius: 6, fontSize: 13, marginBottom: 20,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  label: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#555e72' },
  inputIcon: {
    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
    color: '#555e72', display: 'flex', alignItems: 'center',
  },
  input: {
    width: '100%', padding: '10px 12px 10px 38px',
    background: '#111318', border: '1px solid #252b37', borderRadius: 8,
    color: '#f0f2f8', fontSize: 14, outline: 'none',
    transition: 'all 0.2s', fontFamily: 'inherit',
  },
  submitBtn: {
    width: '100%', padding: '13px', background: '#d4a017', color: '#000',
    border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
    cursor: 'pointer', letterSpacing: 0.5, transition: 'all 0.2s', marginTop: 4,
  },
  submitDisabled: { opacity: 0.7, cursor: 'not-allowed' },
  spinner: {
    width: 15, height: 15, border: '2px solid transparent',
    borderTop: '2px solid #000', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite', display: 'inline-block',
  },
  signinRow: { marginTop: 20, textAlign: 'center', fontSize: 13, color: '#555e72', paddingTop: 16, borderTop: '1px solid #1f2430' },
  signinLink: { color: '#d4a017', fontWeight: 600, textDecoration: 'none', marginLeft: 4 },
};

export default Register;
