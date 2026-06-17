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
      background: '#080a0d',
      padding: '0'
    }}>
      {/* Header */}
      <div style={{
        background: '#0c0e12',
        borderBottom: '1px solid #161a21',
        padding: '0 28px',
        height: 60,
        display: 'flex',
        alignItems: 'center',
        marginBottom: '0'
      }}>
        <div style={{ 
          maxWidth: '860px', 
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontFamily: "'Bebas Neue','Inter',sans-serif", fontSize: 20, letterSpacing: 3, color: '#f5c842' }}>ScriptEase</span>
            <span style={{ width: 1, height: 22, background: '#1f2430' }}></span>
            <h1 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#f0f2f8' }}>
              New Project
            </h1>
          </div>
          <Link to="/">
            <button className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 12px' }}>
              ← Dashboard
            </button>
          </Link>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '32px 28px 60px' }}>
        <div className="create-form" style={{
          background: '#0f1117',
          padding: '36px 40px',
          borderRadius: '14px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          border: '1px solid #1f2430'
        }}>
          {error && (
            <div style={{
              background: 'rgba(230,57,70,0.1)',
              color: '#e63946',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '24px',
              fontSize: '13px',
              border: '1px solid rgba(230,57,70,0.3)'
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
          background: '#0f1117',
          padding: '20px 24px',
          borderRadius: '10px',
          marginTop: '16px',
          border: '1px solid #1a1e26'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#555e72', textTransform: 'uppercase', letterSpacing: 1 }}>
            Pro Tips
          </h3>
          <ul style={{ margin: 0, paddingLeft: '18px', color: '#555e72', fontSize: 13, lineHeight: 1.7 }}>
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