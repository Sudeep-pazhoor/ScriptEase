import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const { logout, token, user } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      loadProjects();
    }
  }, [token]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/projects');
      setProjects(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projects.length > 0) {
      gsap.from('.project-card', { opacity: 0, y: 20, stagger: 0.1, duration: 0.6 });
    }
  }, [projects]);

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.genre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || project.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const deleteProject = async (projectId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await axios.delete(`http://localhost:5000/api/projects/${projectId}`);
        setProjects(projects.filter(p => p._id !== projectId));
      } catch (err) {
        alert('Failed to delete project');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'development': return '#ffc107';
      case 'pre-production': return '#17a2b8';
      case 'production': return '#28a745';
      case 'post-production': return '#fd7e14';
      case 'completed': return '#6f42c1';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return (
      <div className="app-layout">
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid var(--border-primary)', 
            borderTop: '4px solid var(--bg-accent)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p>Loading your projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      {/* Header */}
      <div style={{
        background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-primary)',
        padding: '20px 24px'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: '700' }}>
              Welcome back, {user?.username || 'Writer'}! 🎬
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Ready to bring your stories to life?
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              className="btn btn-ghost"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <Link to="/create">
              <button className="btn btn-primary">
                ✨ New Project
              </button>
            </Link>
            <button onClick={logout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
        {/* Search and Filters */}
        <div style={{ 
          display: 'flex', 
          gap: '16px', 
          marginBottom: '32px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="🔍 Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ minWidth: '150px' }}
          >
            <option value="all">All Status</option>
            <option value="development">Development</option>
            <option value="pre-production">Pre-Production</option>
            <option value="production">Production</option>
            <option value="post-production">Post-Production</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '80px 20px',
            background: 'var(--bg-primary)',
            borderRadius: '12px',
            border: '2px dashed var(--border-secondary)',
            opacity: 1,
            zIndex: 1
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎭</div>
            <h3 style={{ marginBottom: '8px' }}>
              {searchTerm || filterStatus !== 'all' ? 'No projects match your search' : 'No projects yet'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Create your first screenplay project to get started!'
              }
            </p>
            <Link to="/create">
              <button className="btn btn-primary btn-lg">
                🚀 Create Your First Project
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', 
            gap: '24px' 
          }}>
            {filteredProjects.map(project => (
              <div
                key={project._id}
                className="project-card"
                onClick={() => navigate(`/editor/${project._id}`)}
                style={{
                  background: 'var(--bg-primary)',
                  borderRadius: '12px',
                  padding: '24px',
                  border: '1px solid var(--border-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  opacity: 1,
                  zIndex: 1
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-4px)';
                  e.target.style.boxShadow = '0 8px 25px var(--shadow-medium)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                {/* Status Badge */}
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: getStatusColor(project.status),
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '10px',
                  fontWeight: '600',
                  textTransform: 'uppercase'
                }}>
                  {project.status || 'development'}
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <h3 style={{ 
                    margin: '0 0 8px 0', 
                    fontSize: '20px',
                    fontWeight: '600',
                    color: 'var(--text-primary)',
                    paddingRight: '80px'
                  }}>
                    {project.title}
                  </h3>
                  <div style={{ 
                    display: 'flex', 
                    gap: '12px', 
                    fontSize: '14px', 
                    color: 'var(--text-secondary)',
                    marginBottom: '12px'
                  }}>
                    <span>🎭 {project.genre}</span>
                    <span>🌐 {project.language}</span>
                  </div>
                </div>

                {project.synopsis && (
                  <p style={{ 
                    fontSize: '14px', 
                    color: 'var(--text-secondary)', 
                    lineHeight: '1.5',
                    marginBottom: '16px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {project.synopsis}
                  </p>
                )}

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border-primary)'
                }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <div>{project.scenes?.length || 0} scenes</div>
                    <div>Updated {new Date(project.updatedAt).toLocaleDateString()}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => deleteProject(project._id, e)}
                      style={{ color: '#dc3545' }}
                    >
                      🗑️
                    </button>
                    <button className="btn btn-primary btn-sm">
                      Open →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div style={{
        background: 'var(--bg-primary)',
        borderTop: '1px solid var(--border-primary)',
        padding: '24px',
        marginTop: '40px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '24px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--bg-accent)' }}>
                {projects.length}
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Total Projects
              </div>
            </div>
            <div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--bg-accent)' }}>
                {projects.reduce((total, p) => total + (p.scenes?.length || 0), 0)}
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Total Scenes
              </div>
            </div>
            <div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--bg-accent)' }}>
                {projects.filter(p => p.status === 'completed').length}
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Completed
              </div>
            </div>
            <div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--bg-accent)' }}>
                {projects.filter(p => p.status === 'production').length}
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                In Production
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;