import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.root}>
      {/* Film-strip decoration — fixed, no scroll impact */}
      <FilmStrip side="left" />
      <FilmStrip side="right" />

      {/* Center panel */}
      <div style={styles.center}>
        {/* Logo mark */}
        <div style={styles.logoWrap}>
          <div style={styles.clapperIcon}>
            <ClapperSVG />
          </div>
          <div>
            <div style={styles.brand}>ScriptEase</div>
            <div style={styles.brandSub}>Professional Screenplay Platform</div>
          </div>
        </div>

        {/* Card */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h1 style={styles.cardTitle}>Sign In</h1>
            <p style={styles.cardSub}>Enter your credentials to continue</p>
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  type="email"
                  style={styles.input}
                  placeholder="you@studio.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type="password"
                  style={styles.input}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" style={{...styles.submitBtn, ...(loading ? styles.submitBtnLoading : {})}} disabled={loading}>
              {loading ? (
                <span style={styles.loadingRow}>
                  <span style={styles.spinner}></span>
                  Authenticating...
                </span>
              ) : 'Sign In to ScriptEase'}
            </button>
          </form>

          <div style={styles.divider}><span style={styles.dividerText}>New here?</span></div>
          <Link to="/register" style={styles.registerLink}>Create your account →</Link>
        </div>

        <div style={styles.footNote}>Industry-grade tools for screenwriters &amp; directors</div>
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
      {/* Sprocket holes top strip */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 4px', position: 'absolute', top: 0, bottom: 0, left: 0, width: 10 }}>
        {frames.map((_, i) => <div key={i} style={{ width: 6, height: 10, background: '#1a1e26', borderRadius: 2, flexShrink: 0 }}></div>)}
      </div>
      {/* Color frames */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 12, right: 0, display: 'flex', flexDirection: 'column', gap: 3, padding: '6px 0', overflow: 'hidden' }}>
        {frames.map((_, i) => (
          <div key={i} style={{
            flex: 1,
            minHeight: 28,
            borderRadius: 2,
            opacity: 0.12 + (i % 3) * 0.06,
            background: ['#f5c842','#e63946','#00c2c7','#a78bfa','#4ade80','#fb923c'][i % 6],
          }}></div>
        ))}
      </div>
    </div>
  );
}

function ClapperSVG() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="9" width="20" height="13" rx="2" fill="#d4a017" opacity="0.9"/>
      <path d="M2 9 L22 9 L22 7 L2 7 Z" fill="#f5c842"/>
      <line x1="7" y1="7" x2="5" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="12" y1="7" x2="10" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="17" y1="7" x2="15" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
    </svg>
  );
}

/* ── Styles ── */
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
  },
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    width: '100%',
    maxWidth: 480,
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  clapperIcon: {
    width: 52,
    height: 52,
    background: 'rgba(212,160,23,0.12)',
    border: '1px solid rgba(212,160,23,0.25)',
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontSize: 28,
    fontWeight: 400,
    letterSpacing: 4,
    color: '#f5c842',
    lineHeight: 1,
  },
  brandSub: {
    fontSize: 11,
    color: '#555e72',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    background: '#111318',
    border: '1px solid #252b37',
    borderRadius: 14,
    padding: '36px 36px 28px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(245,200,66,0.04)',
  },
  cardHeader: { marginBottom: 28 },
  cardTitle: { fontSize: 22, fontWeight: 700, color: '#f0f2f8', letterSpacing: '-0.3px' },
  cardSub: { fontSize: 13, color: '#555e72', marginTop: 6 },
  errorBox: {
    background: 'rgba(230,57,70,0.1)',
    border: '1px solid rgba(230,57,70,0.3)',
    color: '#e63946',
    padding: '10px 14px',
    borderRadius: 6,
    fontSize: 13,
    marginBottom: 20,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#555e72' },
  inputWrap: { position: 'relative' },
  inputIcon: {
    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
    color: '#555e72', display: 'flex', alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '10px 12px 10px 38px',
    background: '#161a21',
    border: '1px solid #252b37',
    borderRadius: 8,
    color: '#f0f2f8',
    fontSize: 14,
    outline: 'none',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
  },
  submitBtn: {
    width: '100%',
    padding: '13px',
    background: '#d4a017',
    color: '#000',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    letterSpacing: 0.5,
    transition: 'all 0.2s',
    marginTop: 4,
  },
  submitBtnLoading: { opacity: 0.7, cursor: 'not-allowed' },
  loadingRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
  spinner: {
    width: 15, height: 15,
    border: '2px solid transparent',
    borderTop: '2px solid #000',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    display: 'inline-block',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    margin: '24px 0 14px',
    gap: 12,
  },
  dividerText: {
    fontSize: 12,
    color: '#555e72',
    width: '100%',
    textAlign: 'center',
    position: 'relative',
  },
  registerLink: {
    display: 'block',
    textAlign: 'center',
    color: '#d4a017',
    fontSize: 13,
    fontWeight: 600,
    textDecoration: 'none',
    padding: '10px',
    border: '1px solid rgba(212,160,23,0.2)',
    borderRadius: 8,
    transition: 'all 0.2s',
    background: 'rgba(212,160,23,0.04)',
  },
  footNote: {
    fontSize: 11,
    color: '#2d3444',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
};

export default Login;
