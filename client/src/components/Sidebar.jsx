import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ activeView, setActiveView, project }) => {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const navItems = [
    {
      section: 'Writing',
      items: [
        { id: 'script', label: 'Script', icon: '📝' },
        { id: 'synopsis', label: 'Synopsis', icon: '📄' }
      ]
    },
    {
      section: 'Pre-Production',
      items: [
        { id: 'storyboard', label: 'Storyboard', icon: '🎬' },
        { id: 'catalog', label: 'Catalog', icon: '📚' },
        { id: 'cast-crew', label: 'Cast & Crew', icon: '👥' }
      ]
    },
    {
      section: 'Production',
      items: [
        { id: 'schedule', label: 'Schedule', icon: '📅' },
        { id: 'budget', label: 'Budget', icon: '💰' },
        { id: 'reports', label: 'Reports', icon: '📊' }
      ]
    }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">ScriptEase</div>
        <button 
          className="theme-toggle"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
      
      <div className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Project</div>
          <div 
            className="nav-item"
            onClick={() => navigate('/')}
          >
            <span className="nav-icon">🏠</span>
            Dashboard
          </div>
          <div className="nav-item">
            <span className="nav-icon">⚙️</span>
            Settings
          </div>
        </div>

        {navItems.map((section) => (
          <div key={section.section} className="nav-section">
            <div className="nav-section-title">{section.section}</div>
            {section.items.map((item) => (
              <div
                key={item.id}
                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                onClick={() => setActiveView(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
        ))}
      </div>
      
      <div className="sidebar-footer" style={{ padding: '20px', borderTop: '1px solid var(--border-primary)' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
          {project?.title || 'Untitled Project'}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          {project?.scenes?.length || 0} scenes
        </div>
        <button 
          className="btn btn-secondary btn-sm"
          onClick={() => {
            logout();
            navigate('/');
          }}
          style={{ width: '100%' }}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;