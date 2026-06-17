import { useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const NAV_SECTIONS = [
  {
    id: 'writing',
    label: 'Writing',
    items: [
      { id: 'script',    label: 'Script',    icon: <ScriptIcon /> },
      { id: 'synopsis',  label: 'Synopsis',  icon: <DocIcon /> },
    ],
  },
  {
    id: 'prep',
    label: 'Pre-Production',
    items: [
      { id: 'storyboard', label: 'Storyboard', icon: <ImageIcon /> },
      { id: 'catalog',    label: 'Catalog',    icon: <CatalogIcon /> },
      { id: 'cast-crew',  label: 'Cast & Crew', icon: <PeopleIcon /> },
    ],
  },
  {
    id: 'production',
    label: 'Production',
    items: [
      { id: 'schedule', label: 'Schedule', icon: <CalendarIcon /> },
      { id: 'budget',   label: 'Budget',   icon: <BudgetIcon /> },
      { id: 'reports',  label: 'Reports',  icon: <ReportIcon /> },
    ],
  },
];

const Sidebar = ({ activeView, setActiveView, project }) => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState({});

  const toggleSection = (id) => setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <nav style={S.sidebar}>
      {/* Logo */}
      <div style={S.logoRow}>
        <div style={S.logoMark}><ClapperSVG /></div>
        <div>
          <div style={S.logoText}>ScriptEase</div>
        </div>
      </div>

      {/* Project info */}
      <div style={S.projectInfo}>
        <div style={S.projectName} title={project?.title}>
          {project?.title || 'Untitled Project'}
        </div>
        <div style={S.projectMeta}>{project?.scenes?.length || 0} scenes · {project?.genre || 'Drama'}</div>
      </div>

      {/* Dashboard link */}
      <div style={S.navTop}>
        <div onClick={() => navigate('/')} style={S.homeItem}>
          <HomeIcon />
          <span>Dashboard</span>
        </div>
      </div>

      {/* Navigation */}
      <div style={S.navBody}>
        {NAV_SECTIONS.map(section => (
          <div key={section.id} style={S.section}>
            <button
              style={S.sectionHeader}
              onClick={() => toggleSection(section.id)}
            >
              <span style={S.sectionLabel}>{section.label}</span>
              <span style={{ ...S.chevron, transform: collapsed[section.id] ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
                <ChevronIcon />
              </span>
            </button>

            {!collapsed[section.id] && section.items.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                style={{
                  ...S.navItem,
                  ...(activeView === item.id ? S.navItemActive : {}),
                }}
              >
                <span style={{ ...S.navIcon, color: activeView === item.id ? '#f5c842' : '#555e72' }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={S.footer}>
        <button
          onClick={() => { logout(); navigate('/'); }}
          style={S.logoutBtn}
        >
          <LogoutIcon />
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  );
};

/* ── Icons ── */
function ClapperSVG() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="9" width="20" height="13" rx="2" fill="#d4a017" opacity="0.9"/>
      <path d="M2 9 L22 9 L22 7 L2 7 Z" fill="#f5c842"/>
      <line x1="7" y1="7" x2="5" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="12" y1="7" x2="10" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
      <line x1="17" y1="7" x2="15" y2="2" stroke="#f5c842" strokeWidth="1.5"/>
    </svg>
  );
}
function HomeIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function ScriptIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>; }
function DocIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>; }
function ImageIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>; }
function CatalogIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>; }
function PeopleIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function CalendarIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>; }
function BudgetIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>; }
function ReportIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>; }
function ChevronIcon() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>; }
function LogoutIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }

/* ── Styles ── */
const S = {
  sidebar: {
    width: 220,
    flexShrink: 0,
    background: '#08090c',
    borderRight: '1px solid #161a21',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    color: '#f0f2f8',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '14px 16px',
    borderBottom: '1px solid #161a21',
    flexShrink: 0,
  },
  logoMark: {
    width: 36, height: 36,
    background: 'rgba(212,160,23,0.1)',
    border: '1px solid rgba(212,160,23,0.2)',
    borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  logoText: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontSize: 18, fontWeight: 400, letterSpacing: 3, color: '#f5c842',
  },
  projectInfo: {
    padding: '12px 16px',
    borderBottom: '1px solid #161a21',
    flexShrink: 0,
  },
  projectName: {
    fontSize: 13, fontWeight: 600, color: '#f0f2f8',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  projectMeta: { fontSize: 11, color: '#2d3444', marginTop: 3 },
  navTop: { padding: '8px 8px 0', flexShrink: 0 },
  homeItem: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 10px',
    color: '#555e72', fontSize: 13, cursor: 'pointer',
    borderRadius: 6, transition: 'all 0.15s',
    background: 'transparent', border: 'none', width: '100%',
  },
  navBody: { flex: 1, overflowY: 'auto', padding: '8px 8px' },
  section: { marginBottom: 4 },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', padding: '6px 10px', background: 'none', border: 'none',
    cursor: 'pointer', color: '#2d3444', fontSize: 10, fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: 1.5,
  },
  sectionLabel: {},
  chevron: { color: '#2d3444', display: 'flex', transition: 'transform 0.2s' },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 9,
    width: '100%', padding: '8px 10px',
    background: 'none', border: 'none',
    color: '#8a93a8', fontSize: 13, fontWeight: 500,
    cursor: 'pointer', borderRadius: 6,
    transition: 'all 0.15s', textAlign: 'left',
    borderLeft: '2px solid transparent',
  },
  navItemActive: {
    background: 'rgba(245,200,66,0.07)',
    color: '#f5c842',
    borderLeftColor: '#f5c842',
    fontWeight: 600,
  },
  navIcon: { display: 'flex', flexShrink: 0, transition: 'color 0.15s' },
  footer: {
    padding: '12px 8px',
    borderTop: '1px solid #161a21',
    flexShrink: 0,
  },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: 8,
    width: '100%', padding: '8px 10px',
    background: 'none', border: 'none',
    color: '#555e72', fontSize: 13, cursor: 'pointer',
    borderRadius: 6, transition: 'all 0.15s', textAlign: 'left',
  },
};

export default Sidebar;
