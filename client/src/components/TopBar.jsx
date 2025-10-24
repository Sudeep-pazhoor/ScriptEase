import { useState } from 'react';
import axios from 'axios';

const TopBar = ({ project, autoSaveStatus, onExport, onSave }) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [shareAccess, setShareAccess] = useState('viewer');

  const getStatusColor = () => {
    switch (autoSaveStatus) {
      case 'saving': return '#ffc107';
      case 'saved': return '#28a745';
      case 'error': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = () => {
    switch (autoSaveStatus) {
      case 'saving': return 'Saving...';
      case 'saved': return 'All changes saved';
      case 'error': return 'Save failed';
      default: return 'Unknown';
    }
  };

  const handleExport = async (format) => {
    try {
      let response;
      let filename;
      let mimeType;

      switch (format) {
        case 'pdf':
          response = await axios.get(`http://localhost:5000/api/projects/${project._id}/export/pdf`, {
            responseType: 'blob'
          });
          filename = `${project.title}.pdf`;
          mimeType = 'application/pdf';
          break;
        case 'docx':
          response = await axios.get(`http://localhost:5000/api/projects/${project._id}/export/docx`, {
            responseType: 'blob'
          });
          filename = `${project.title}.docx`;
          mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          break;
        case 'txt':
          response = await axios.get(`http://localhost:5000/api/projects/${project._id}/export/txt`, {
            responseType: 'blob'
          });
          filename = `${project.title}.txt`;
          mimeType = 'text/plain';
          break;
        case 'fountain':
          response = await axios.get(`http://localhost:5000/api/projects/${project._id}/export/fountain`, {
            responseType: 'blob'
          });
          filename = `${project.title}.fountain`;
          mimeType = 'text/plain';
          break;
        default:
          onExport();
          return;
      }

      const blob = new Blob([response.data], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
      
      setShowExportMenu(false);
    } catch (err) {
      console.error('Export failed:', err);
      alert(`Failed to export ${format.toUpperCase()}`);
    }
  };

  const handleShare = async () => {
    if (!shareEmail) {
      alert('Please enter an email address');
      return;
    }

    try {
      await axios.post(`http://localhost:5000/api/projects/${project._id}/share`, {
        email: shareEmail,
        access: shareAccess
      });
      
      alert(`Project shared with ${shareEmail} as ${shareAccess}`);
      setShareEmail('');
      setShowShareMenu(false);
    } catch (err) {
      console.error('Share failed:', err);
      alert('Failed to share project');
    }
  };

  const copyShareLink = () => {
    const shareLink = `${window.location.origin}/shared/${project._id}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      alert('Share link copied to clipboard!');
    });
  };

  return (
    <div className="top-bar">
      <div className="project-title">
        {project.title}
        <span style={{ 
          fontSize: '12px', 
          color: 'var(--text-secondary)', 
          marginLeft: '12px',
          fontWeight: 'normal'
        }}>
          v{project.version || '1.0'}
        </span>
      </div>
      
      <div className="top-bar-actions">
        <div style={{ 
          fontSize: '12px', 
          color: getStatusColor(),
          marginRight: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: getStatusColor()
          }}></div>
          {getStatusText()}
        </div>
        
        {/* Share Menu */}
        <div style={{ position: 'relative' }}>
          <button 
            className="btn btn-ghost btn-sm"
            onClick={() => setShowShareMenu(!showShareMenu)}
          >
            📤 Share
          </button>
          {showShareMenu && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: '0',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-primary)',
              borderRadius: '6px',
              boxShadow: '0 4px 12px var(--shadow-medium)',
              zIndex: 1000,
              minWidth: '300px',
              marginTop: '4px',
              padding: '16px'
            }}>
              <h4 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Share Project</h4>
              
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="Enter email address"
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  style={{ fontSize: '12px' }}
                />
              </div>
              
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <select
                  className="form-select"
                  value={shareAccess}
                  onChange={(e) => setShareAccess(e.target.value)}
                  style={{ fontSize: '12px' }}
                >
                  <option value="viewer">Viewer (Read Only)</option>
                  <option value="editor">Editor (Can Edit)</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={handleShare}
                  style={{ flex: 1 }}
                >
                  Share
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowShareMenu(false)}
                >
                  Cancel
                </button>
              </div>
              
              <div style={{ borderTop: '1px solid var(--border-primary)', paddingTop: '12px' }}>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={copyShareLink}
                  style={{ width: '100%', fontSize: '12px' }}
                >
                  🔗 Copy Share Link
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Export Menu */}
        <div style={{ position: 'relative' }}>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => setShowExportMenu(!showExportMenu)}
          >
            📄 Export
          </button>
          {showExportMenu && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: '0',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-primary)',
              borderRadius: '6px',
              boxShadow: '0 4px 12px var(--shadow-medium)',
              zIndex: 1000,
              minWidth: '150px',
              marginTop: '4px'
            }}>
              <div 
                className="nav-item"
                onClick={() => handleExport('pdf')}
                style={{ padding: '8px 12px', fontSize: '14px' }}
              >
                📄 PDF
              </div>
              <div 
                className="nav-item"
                onClick={() => handleExport('docx')}
                style={{ padding: '8px 12px', fontSize: '14px' }}
              >
                📝 DOCX
              </div>
              <div 
                className="nav-item"
                onClick={() => handleExport('txt')}
                style={{ padding: '8px 12px', fontSize: '14px' }}
              >
                📋 TXT
              </div>
              <div 
                className="nav-item"
                onClick={() => handleExport('fountain')}
                style={{ padding: '8px 12px', fontSize: '14px' }}
              >
                ⛲ Fountain
              </div>
            </div>
          )}
        </div>
        
        <button 
          className="btn btn-primary btn-sm"
          onClick={onSave}
        >
          💾 Save
        </button>
      </div>
    </div>
  );
};

export default TopBar;