import React, { useState } from 'react';
import CatalogPanel from './components/CatalogPanel';

const DebugCatalog = () => {
  const [project, setProject] = useState({
    _id: 'test-project-id',
    title: 'Debug Test Project',
    characters: [],
    locations: [],
    props: [],
    castMembers: [],
    crewMembers: []
  });

  const [updateLog, setUpdateLog] = useState([]);

  const handleUpdateProject = (updatedProject) => {
    console.log('🔄 Project Update Called:', {
      timestamp: new Date().toISOString(),
      projectId: updatedProject._id,
      title: updatedProject.title,
      castMembers: updatedProject.castMembers?.length || 0,
      crewMembers: updatedProject.crewMembers?.length || 0,
      lastCastMember: updatedProject.castMembers?.[updatedProject.castMembers.length - 1],
      lastCrewMember: updatedProject.crewMembers?.[updatedProject.crewMembers.length - 1]
    });
    
    // Log the update operation
    setUpdateLog(prev => [...prev, {
      timestamp: new Date().toISOString(),
      action: 'Project Updated',
      castCount: updatedProject.castMembers?.length || 0,
      crewCount: updatedProject.crewMembers?.length || 0,
      success: true
    }]);
    
    setProject(updatedProject);
  };

  const clearLog = () => {
    setUpdateLog([]);
  };

  const simulateServerSave = async () => {
    try {
      console.log('🚀 Simulating server save...');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate server validation
      if (!project._id) {
        throw new Error('Project ID is missing');
      }
      
      if (!project.title) {
        throw new Error('Project title is required');
      }
      
      console.log('✅ Server save simulation successful');
      alert('Server save simulation successful!');
    } catch (error) {
      console.error('❌ Server save simulation failed:', error);
      alert(`Server save simulation failed: ${error.message}`);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex' }}>
      {/* Main Catalog Panel */}
      <div style={{ flex: 1 }}>
        <CatalogPanel 
          project={project}
          onUpdateProject={handleUpdateProject}
        />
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
              _id: project._id,
              title: project.title,
              castMembers: project.castMembers?.map(c => ({
                id: c.id,
                actorName: c.actorName,
                characterName: c.characterName
              })) || [],
              crewMembers: project.crewMembers?.map(c => ({
                id: c.id,
                name: c.name,
                role: c.role
              })) || []
            }, null, 2)}
          </pre>
        </div>
        
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4>Update Log ({updateLog.length})</h4>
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
            maxHeight: '200px',
            overflow: 'auto'
          }}>
            {updateLog.length === 0 ? (
              <p style={{ color: '#666', fontSize: '12px' }}>No updates yet</p>
            ) : (
              updateLog.slice(-5).reverse().map((log, index) => (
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
                    Cast: {log.castCount}, Crew: {log.crewCount}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div>
          <h4>Test Actions</h4>
          <button 
            onClick={simulateServerSave}
            style={{
              padding: '8px 16px',
              background: '#4285f4',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginBottom: '8px',
              width: '100%'
            }}
          >
            Simulate Server Save
          </button>
          
          <button 
            onClick={() => {
              console.log('Current project data:', project);
              console.log('Cast members:', project.castMembers);
              console.log('Crew members:', project.crewMembers);
            }}
            style={{
              padding: '8px 16px',
              background: '#34a853',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            Log Project Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default DebugCatalog;