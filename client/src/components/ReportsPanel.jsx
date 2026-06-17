import { useState } from 'react';

const ReportsPanel = ({ project, onUpdateProject }) => {
  const [activeReport, setActiveReport] = useState('overview');

  const reports = [
    { id: 'overview', label: 'Project Overview' },
    { id: 'progress', label: 'Progress Report' },
    { id: 'budget-summary', label: 'Budget Summary' },
    { id: 'schedule-report', label: 'Schedule Report' }
  ];

  const getProjectStats = () => {
    const scenes = project?.scenes || [];
    const budget = project?.budget || [];
    const cast = project?.castMembers || [];
    const crew = project?.crewMembers || [];
    
    return {
      totalScenes: scenes.length,
      completedScenes: scenes.filter(s => s.status === 'completed').length,
      totalBudget: budget.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0),
      castCount: cast.length,
      crewCount: crew.length,
      createdDate: project?.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'N/A',
      lastModified: project?.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : 'N/A'
    };
  };

  const stats = getProjectStats();

  return (
    <div className="reports-panel" style={{ padding: '24px', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Reports</h2>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {reports.map(report => (
            <button
              key={report.id}
              className={`btn btn-sm ${activeReport === report.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveReport(report.id)}
            >
              {report.label}
            </button>
          ))}
        </div>
      </div>

      {activeReport === 'overview' && (
        <div>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '20px',
            marginBottom: '32px'
          }}>
            <div style={{
              background: 'var(--bg-secondary)',
              padding: '24px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
              textAlign: 'center'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Scenes</h3>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--bg-accent)' }}>
                {stats.totalScenes}
              </div>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
                {stats.completedScenes} completed
              </p>
            </div>

            <div style={{
              background: 'var(--bg-secondary)',
              padding: '24px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
              textAlign: 'center'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Budget</h3>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--bg-accent)' }}>
                ${stats.totalBudget.toLocaleString()}
              </div>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
                Total allocated
              </p>
            </div>

            <div style={{
              background: 'var(--bg-secondary)',
              padding: '24px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
              textAlign: 'center'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Cast</h3>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--bg-accent)' }}>
                {stats.castCount}
              </div>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
                Members
              </p>
            </div>

            <div style={{
              background: 'var(--bg-secondary)',
              padding: '24px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
              textAlign: 'center'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Crew</h3>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--bg-accent)' }}>
                {stats.crewCount}
              </div>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
                Members
              </p>
            </div>
          </div>

          <div style={{
            background: 'var(--bg-secondary)',
            padding: '24px',
            borderRadius: '8px',
            border: '1px solid var(--border-primary)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Project Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Title:</strong>
                <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>{project?.title || 'Untitled'}</p>
              </div>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Genre:</strong>
                <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>{project?.genre || 'Not specified'}</p>
              </div>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Created:</strong>
                <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>{stats.createdDate}</p>
              </div>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Last Modified:</strong>
                <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>{stats.lastModified}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeReport === 'progress' && (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          color: 'var(--text-secondary)'
        }}>
          <h3>Progress Report</h3>
          <p>Detailed progress tracking coming soon...</p>
        </div>
      )}

      {activeReport === 'budget-summary' && (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          color: 'var(--text-secondary)'
        }}>
          <h3>Budget Summary</h3>
          <p>Comprehensive budget analysis coming soon...</p>
        </div>
      )}

      {activeReport === 'schedule-report' && (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          color: 'var(--text-secondary)'
        }}>
          <h3>Schedule Report</h3>
          <p>Schedule analysis and timeline reports coming soon...</p>
        </div>
      )}
    </div>
  );
};

export default ReportsPanel;