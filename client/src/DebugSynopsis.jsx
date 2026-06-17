import React, { useState } from 'react';
import SynopsisEditor from './components/SynopsisEditor';

const DebugSynopsis = () => {
  const [project, setProject] = useState({
    _id: 'test-project-id',
    title: 'Debug Test Project',
    synopsis: '<p>This is a test synopsis for debugging. Try editing this content.</p>'
  });

  const [formatting, setFormatting] = useState({
    fontFamily: 'Times New Roman',
    fontSize: 14,
    lineSpacing: 1.5
  });

  const [saveLog, setSaveLog] = useState([]);

  const handleUpdateProject = (updatedProject) => {
    console.log('🔄 Project Update Called:', {
      timestamp: new Date().toISOString(),
      synopsis: updatedProject.synopsis?.substring(0, 100) + '...',
      fullProject: updatedProject
    });
    
    // Log the save operation
    setSaveLog(prev => [...prev, {
      timestamp: new Date().toISOString(),
      action: 'Project Updated',
      synopsisLength: updatedProject.synopsis?.length || 0,
      success: true
    }]);
    
    setProject(updatedProject);
    
    if (updatedProject.formatting) {
      setFormatting(updatedProject.formatting);
    }
  };

  const clearLog = () => {
    setSaveLog([]);
  };

  return (
    <div style={{ height: '100vh', display: 'flex' }}>
      {/* Editor */}
      <div style={{ flex: 1, padding: '20px' }}>
        <h1>Synopsis Editor Debug</h1>
        <div style={{ height: 'calc(100vh - 100px)', border: '1px solid #ccc', borderRadius: '8px' }}>
          <SynopsisEditor 
            project={project}
            onUpdateProject={handleUpdateProject}
            formatting={formatting}
          />
        </div>
      </div>
      
      {/* Debug Panel */}
      <div style={{ 
        width: '400px', 
        background: '#f5f5f5', 
        padding: '20px', 
        borderLeft: '1px solid #ccc',
        overflow: 'auto'
      }}>
        <h3>Debug Panel</h3>
        
        <div style={{ marginBottom: '20px' }}>
          <h4>Project State</h4>
          <pre style={{ 
            background: 'white', 
            padding: '10px', 
            borderRadius: '4px',
            fontSize: '12px',
            overflow: 'auto',
            maxHeight: '200px'
          }}>
            {JSON.stringify({
              title: project.title,
              synopsisLength: project.synopsis?.length || 0,
              formatting: formatting
            }, null, 2)}
          </pre>
        </div>
        
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4>Save Log ({saveLog.length})</h4>
            <button onClick={clearLog} style={{ 
              padding: '4px 8px', 
              fontSize: '12px',
              background: '#ff6b6b',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}>
              Clear
            </button>
          </div>
          <div style={{ 
            background: 'white', 
            padding: '10px', 
            borderRadius: '4px',
            maxHeight: '300px',
            overflow: 'auto'
          }}>
            {saveLog.length === 0 ? (
              <p style={{ color: '#666', fontSize: '12px' }}>No save operations yet</p>
            ) : (
              saveLog.slice(-10).reverse().map((log, index) => (
                <div key={index} style={{ 
                  padding: '8px', 
                  borderBottom: '1px solid #eee',
                  fontSize: '12px'
                }}>
                  <div style={{ fontWeight: 'bold', color: log.success ? '#4caf50' : '#f44336' }}>
                    {log.action}
                  </div>
                  <div style={{ color: '#666' }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                  <div style={{ color: '#666' }}>
                    Synopsis: {log.synopsisLength} chars
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div>
          <h4>Test Actions</h4>
          <button 
            onClick={() => handleUpdateProject({
              ...project, 
              synopsis: '<p>Test content updated at ' + new Date().toLocaleTimeString() + '</p>'
            })}
            style={{
              padding: '8px 16px',
              background: '#4285f4',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '8px'
            }}
          >
            Test Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default DebugSynopsis;