import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';

const STATUS_META = {
  development:     { label: 'Development',    color: '#f5c842', bg: 'rgba(245,200,66,0.1)' },
  'pre-production':{ label: 'Pre-Production', color: '#00c2c7', bg: 'rgba(0,194,199,0.1)' },
  production:      { label: 'Production',     color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
  'post-production':{ label: 'Post-Production', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
  completed:       { label: 'Completed',      color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  default:         { label: 'Unknown',        color: '#555e72', bg: 'rgba(85,94,114,0.1)' },
};

function getStatus(s) { return STATUS_META[s] || STATUS_META.default; }

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const { logout, token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => { if (token) loadProjects(); }, [token]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/projects');
      setProjects(res.data);
    } catch (err) {
      if (err.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projects.length > 0) {
      gsap.from('.proj-card', { opacity: 0, y: 24, stagger: 0.07, duration: 0.5, ease: 'power2.out' });
    }
  }, [projects]);

  const filteredProjects = projects.filter(p => {
    const q = searchTerm.toLowerCase();
    const matchSearch = p.title.toLowerCase().includes(q) || (p.genre || '').toLowerCase().includes(q);
    const matchFilter = filterStatus === 'all' || p.status === filterStatus;
    return matchSearch && matchFilter;
  });

  const deleteProject = async (id, e) => {
    e.preventDefault(); e.stopPropagation();
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    try {
      await axios.delete(`http://localhost:5000/api/projects/${id}`);
      setProjects(projects.filter(p => p._id !== id));
    } catch { alert('Failed to delete project'); }
  };

  const stats = [
    { label: 'Total Projects', value: projects.length, icon: <FolderIcon />, accent: '#f5c842' },
    { label: 'Total Scenes', value: projects.reduce((a, p) => a + (p.scenes?.length || 0), 0), icon: <SceneIcon />, accent: '#00c2c7' },
    { label: 'In Production', value: projects.filter(p => p.status === 'production').length, icon: <CameraIcon />, accent: '#4ade80' },
    { label: 'Completed', value: projects.filter(p => p.status === 'completed').length, icon: <CheckIcon />, accent: '#a78bfa' },
  ];

  if (loading) {
    return (
      <div style={S.loadingScreen}>
        <div style={S.loadingSpinner}></div>
        <p style={{ color: '#555e72', fontSize: 13, marginTop: 16 }}>Loading your projects...</p>
      </div>
    );
  }

  return (
    <div style={S.root}>
      {/* ── TOPBAR ── */}
      <header style={S.header}>
        <div style={S.headerInner}>
          <div style={S.headerLeft}>
            <div style={S.logoWrap}>
              <ClapperIcon />
              <span style={S.logoText}>ScriptEase</span>
            </div>
            <div style={S.headerSep}></div>
            <div>
              <div style={S.greeting}>Welcome back, <span style={S.greetingName}>{user?.username || 'Writer'}</span></div>
              <div style={S.greetingSub}>Ready to roll?</div>
            </div>
          </div>
          <div style={S.headerRight}>
            <Link to="/create">
              <button style={S.newBtn}>
                <span style={{ fontSize: 16, fontWeight: 300, lineHeight: 1 }}>+</span>
                New Project
              </button>
            </Link>
            <button onClick={logout} style={S.logoutBtn}>Sign Out</button>
          </div>
        </div>
      </header>

      {/* ── STATS BAR ── */}
      <div style={S.statsBar}>
        <div style={S.statsInner}>
          {stats.map((s, i) => (
            <div key={i} style={S.statItem}>
              <div style={{ ...S.statIcon, color: s.accent, background: s.accent + '15' }}>{s.icon}</div>
              <div>
                <div style={S.statValue}>{s.value}</div>
                <div style={S.statLabel}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── MAIN ── */}
      <main style={S.main}>
        {/* Search & filters */}
        <div style={S.controls}>
          <div style={S.searchWrap}>
            <span style={S.searchIcon}><SearchIcon /></span>
            <input
              style={S.searchInput}
              placeholder="Search by title or genre..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            style={S.filterSelect}
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="development">Development</option>
            <option value="pre-production">Pre-Production</option>
            <option value="production">Production</option>
            <option value="post-production">Post-Production</option>
            <option value="completed">Completed</option>
          </select>
          <div style={S.projectCount}>
            {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </div>
        </div>

        {/* Grid */}
        {filteredProjects.length === 0 ? (
          <EmptyState hasFilter={!!(searchTerm || filterStatus !== 'all')} />
        ) : (
          <div style={S.grid}>
            {filteredProjects.map(p => (
              <ProjectCard
                key={p._id}
                project={p}
                onOpen={() => navigate(`/editor/${p._id}`)}
                onDelete={(e) => deleteProject(p._id, e)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

/* ── Sub-components ── */
function ProjectCard({ project, onOpen, onDelete }) {
  const st = getStatus(project.status);
  const [hovered, setHovered] = useState(false);
  const updated = new Date(project.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div
      className="proj-card"
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...S.card,
        ...(hovered ? S.cardHover : {}),
        borderColor: hovered ? '#2d3444' : '#1f2430',
      }}
    >
      {/* Top accent line */}
      <div style={{ ...S.cardAccentBar, background: st.color, opacity: hovered ? 1 : 0.5 }}></div>

      {/* Header row */}
      <div style={S.cardTop}>
        <span style={{ ...S.statusBadge, color: st.color, background: st.bg }}>
          {st.label}
        </span>
        <div style={S.cardMeta}>
          <FilmIcon size={14} color="#555e72" />
          <span style={S.sceneCount}>{project.scenes?.length || 0} scenes</span>
        </div>
      </div>

      {/* Title */}
      <h3 style={S.cardTitle}>{project.title}</h3>

      {/* Tags */}
      <div style={S.tagRow}>
        {project.genre && <span style={S.tag}>{project.genre}</span>}
        {project.language && <span style={S.tag}>{project.language}</span>}
      </div>

      {/* Synopsis snippet */}
      {project.synopsis ? (
        <p style={S.synopsis}>{stripHtml(project.synopsis)}</p>
      ) : (
        <p style={{ ...S.synopsis, fontStyle: 'italic', opacity: 0.4 }}>No synopsis yet</p>
      )}

      {/* Footer */}
      <div style={S.cardFooter}>
        <span style={S.updatedAt}>Updated {updated}</span>
        <div style={S.cardActions}>
          <button
            onClick={onDelete}
            style={{ ...S.actionBtn, ...S.actionBtnDanger }}
            title="Delete project"
          >
            <TrashIcon />
          </button>
          <button style={S.openBtn}>Open →</button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ hasFilter }) {
  return (
    <div style={S.empty}>
      <div style={S.emptyIcon}><FilmIcon size={36} color="#2d3444" /></div>
      <h3 style={S.emptyTitle}>{hasFilter ? 'No matches found' : 'Your slate is blank'}</h3>
      <p style={S.emptyText}>
        {hasFilter
          ? 'Try adjusting your search or filter.'
          : 'Create your first project and start writing your next masterpiece.'}
      </p>
      {!hasFilter && (
        <Link to="/create">
          <button style={S.newBtn}>+ Create First Project</button>
        </Link>
      )}
    </div>
  );
}

/* ── Icons ── */
function ClapperIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <rect x="2" y="9" width="20" height="13" rx="2" fill="#d4a017" opacity="0.9"/>
      <path d="M2 9 L22 9 L22 7 L2 7 Z" fill="#f5c842"/>
      <line x1="7" y1="7" x2="5" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="12" y1="7" x2="10" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="17" y1="7" x2="15" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
    </svg>
  );
}
function FilmIcon({ size = 18, color = '#555e72' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
      <line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/>
      <line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/>
      <line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/>
      <line x1="17" y1="7" x2="22" y2="7"/>
    </svg>
  );
}
function FolderIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>; }
function SceneIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>; }
function CameraIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>; }
function CheckIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>; }
function SearchIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>; }
function TrashIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>; }

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

/* ── Styles ── */
const S = {
  root: { minHeight: '100vh', background: '#0c0e14', color: '#f0f2f8' },
  loadingScreen: {
    minHeight: '100vh', background: '#080a0d', display: 'flex',
    flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
  },
  loadingSpinner: {
    width: 36, height: 36, border: '3px solid #1f2430',
    borderTop: '3px solid #d4a017', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  // Header
  header: { background: '#0c0e12', borderBottom: '1px solid #1a1e26' },
  headerInner: { maxWidth: 1300, margin: '0 auto', padding: '0 28px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 20 },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 10 },
  logoText: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontSize: 22, fontWeight: 400, letterSpacing: 4, color: '#f5c842',
  },
  headerSep: { width: 1, height: 28, background: '#1f2430' },
  greeting: { fontSize: 14, fontWeight: 500, color: '#8a93a8' },
  greetingName: { color: '#f0f2f8', fontWeight: 700 },
  greetingSub: { fontSize: 11, color: '#2d3444', marginTop: 1 },
  headerRight: { display: 'flex', alignItems: 'center', gap: 10 },
  newBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 7,
    padding: '9px 18px', background: '#d4a017', color: '#000',
    border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700,
    cursor: 'pointer', letterSpacing: 0.3, transition: 'all 0.2s',
    textDecoration: 'none',
  },
  logoutBtn: {
    padding: '8px 14px', background: 'transparent', color: '#555e72',
    border: '1px solid #1f2430', borderRadius: 8, fontSize: 13,
    fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
  },
  // Stats bar
  statsBar: { background: '#0c0e12', borderBottom: '1px solid #1a1e26' },
  statsInner: { maxWidth: 1300, margin: '0 auto', padding: '0 28px', display: 'flex', gap: 0 },
  statItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 28px 16px 0', marginRight: 28, borderRight: '1px solid #1a1e26' },
  statIcon: { width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: 22, fontWeight: 800, color: '#f0f2f8', lineHeight: 1 },
  statLabel: { fontSize: 11, color: '#555e72', marginTop: 3, letterSpacing: 0.5 },
  // Main
  main: { maxWidth: 1300, margin: '0 auto', padding: '28px 28px 60px', background: '#0c0e14' },
  controls: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28, flexWrap: 'wrap' },
  searchWrap: { flex: 1, minWidth: 220, position: 'relative' },
  searchIcon: { position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#555e72', display: 'flex' },
  searchInput: {
    width: '100%', padding: '10px 12px 10px 40px',
    background: '#111318', border: '1px solid #1f2430', borderRadius: 8,
    color: '#f0f2f8', fontSize: 13, outline: 'none', transition: 'all 0.2s',
    fontFamily: 'inherit',
  },
  filterSelect: {
    padding: '10px 32px 10px 12px', background: '#111318',
    border: '1px solid #1f2430', borderRadius: 8, color: '#8a93a8',
    fontSize: 13, outline: 'none', cursor: 'pointer', fontFamily: 'inherit',
    appearance: 'none',
    backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23555e72' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e\")",
    backgroundPosition: 'right 8px center', backgroundRepeat: 'no-repeat', backgroundSize: 16,
  },
  projectCount: { fontSize: 12, color: '#555e72', letterSpacing: 0.5, whiteSpace: 'nowrap' },
  // Grid
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 },
  // Card
  card: {
    background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 12,
    padding: 0, cursor: 'pointer', transition: 'all 0.25s ease',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
  },
  cardHover: { background: '#1f2535', boxShadow: '0 12px 40px rgba(0,0,0,0.6)', transform: 'translateY(-3px)', borderColor: '#3d4558' },
  cardAccentBar: { height: 2, width: '100%', transition: 'opacity 0.25s' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 18px 0' },
  statusBadge: { fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, padding: '3px 8px', borderRadius: 4 },
  cardMeta: { display: 'flex', alignItems: 'center', gap: 5 },
  sceneCount: { fontSize: 11, color: '#555e72' },
  cardTitle: { fontSize: 17, fontWeight: 700, color: '#ffffff', padding: '10px 18px 6px', letterSpacing: '-0.2px', lineHeight: 1.3 },
  tagRow: { display: 'flex', gap: 6, flexWrap: 'wrap', padding: '0 18px 10px' },
  tag: { fontSize: 11, padding: '3px 8px', background: '#252b3a', border: '1px solid #3d4558', borderRadius: 4, color: '#aab0c0' },
  synopsis: { fontSize: 12, color: '#8a93a8', lineHeight: 1.6, padding: '0 18px 16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderTop: '1px solid #252b3a', marginTop: 'auto' },
  updatedAt: { fontSize: 11, color: '#555e72' },
  cardActions: { display: 'flex', alignItems: 'center', gap: 8 },
  actionBtn: { width: 28, height: 28, borderRadius: 6, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', background: 'transparent', color: '#555e72' },
  actionBtnDanger: { color: '#e63946', background: 'rgba(230,57,70,0.08)' },
  openBtn: { padding: '5px 12px', background: '#d4a017', color: '#000', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' },
  // Empty
  empty: { textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 },
  emptyIcon: { width: 80, height: 80, background: '#111318', border: '1px solid #1f2430', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: 700, color: '#f0f2f8' },
  emptyText: { fontSize: 14, color: '#555e72', maxWidth: 360, lineHeight: 1.6 },
};

export default Dashboard;
