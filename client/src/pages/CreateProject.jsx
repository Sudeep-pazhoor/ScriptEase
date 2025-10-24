import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { gsap } from 'gsap';

function CreateProject() {
  const [formData, setFormData] = useState({
    title: '',
    language: 'English',
    genre: '',
    synopsis: '',
    logline: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:5000/api/projects', formData);
      gsap.to('.create-form', { 
        opacity: 0, 
        y: -20, 
        duration: 0.5, 
        onComplete: () => navigate(`/editor/${response.data._id}`) 
      });
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Failed to create project. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const genres = [
    'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime', 
    'Documentary', 'Drama', 'Family', 'Fantasy', 'Horror', 'Musical', 
    'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western'
  ];

  const languages = [
    'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese',
    'Hindi', 'Malayalam', 'Tamil', 'Telugu', 'Kannada', 'Bengali',
    'Mandarin', 'Japanese', 'Korean', 'Arabic', 'Russian'
  ];

  return (
    <div className="fade-in" style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-secondary)',
      padding: '20px'
    }}>
      {/* Header */}
      <div style={{
        background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-primary)',
        padding: '20px 24px',
        marginBottom: '32px',
        borderRadius: '12px'
      }}>
        <div style={{ 
          maxWidth: '800px', 
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: '700' }}>
              Create New Project ✨
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Start your next screenplay masterpiece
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
            <Link to="/">
              <button className="btn btn-secondary">
                ← Back to Dashboard
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="create-form" style={{
          background: 'var(--bg-primary)',
          padding: '48px',
          borderRadius: '16px',
          boxShadow: '0 4px 20px var(--shadow-medium)',
          border: '1px solid var(--border-primary)'
        }}>
          {error && (
            <div style={{
              background: '#fee',
              color: '#c33',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '24px',
              fontSize: '14px',
              border: '1px solid #fcc'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Project Title *</label>
              <input 
                type="text" 
                className="form-input"
                placeholder="Enter your project title (e.g., 'The Last Stand')"
                value={formData.title} 
                onChange={(e) => handleInputChange('title', e.target.value)} 
                required 
                disabled={loading}
                style={{ fontSize: '16px' }}
              />
              <small style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                Choose a compelling title that captures the essence of your story
              </small>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label">Language *</label>
                <select 
                  className="form-select"
                  value={formData.language} 
                  onChange={(e) => handleInputChange('language', e.target.value)}
                  disabled={loading}
                >
                  {languages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Genre *</label>
                <select 
                  className="form-select"
                  value={formData.genre} 
                  onChange={(e) => handleInputChange('genre', e.target.value)}
                  required 
                  disabled={loading}
                >
                  <option value="">Select a genre</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Logline</label>
              <input 
                type="text" 
                className="form-input"
                placeholder="A one-sentence summary of your story (optional)"
                value={formData.logline} 
                onChange={(e) => handleInputChange('logline', e.target.value)} 
                disabled={loading}
                maxLength="200"
              />
              <small style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                A compelling logline helps pitch your story in one sentence
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Synopsis</label>
              <textarea 
                className="form-input form-textarea"
                placeholder="Brief overview of your story (optional)"
                value={formData.synopsis} 
                onChange={(e) => handleInputChange('synopsis', e.target.value)} 
                disabled={loading}
                rows="4"
                maxLength="1000"
              />
              <small style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                {formData.synopsis.length}/1000 characters
              </small>
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '16px', 
              justifyContent: 'flex-end',
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '1px solid var(--border-primary)'
            }}>
              <Link to="/">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Cancel
                </button>
              </Link>
              <button 
                type="submit" 
                className="btn btn-primary btn-lg"
                disabled={loading || !formData.title || !formData.genre}
              >
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid transparent',
                      borderTop: '2px solid currentColor',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}></div>
                    Creating Project...
                  </div>
                ) : (
                  '🚀 Create Project'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Tips */}
        <div style={{
          background: 'var(--bg-primary)',
          padding: '24px',
          borderRadius: '12px',
          marginTop: '24px',
          border: '1px solid var(--border-primary)'
        }}>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>
            💡 Pro Tips
          </h3>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-secondary)' }}>
            <li>Choose a title that's memorable and reflects your story's tone</li>
            <li>Your logline should capture the main conflict and stakes</li>
            <li>The synopsis can be expanded later as your story develops</li>
            <li>You can always change these details later in the editor</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default CreateProject;