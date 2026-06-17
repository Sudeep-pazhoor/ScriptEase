import React, { useState } from 'react';
import CatalogPanel from './components/CatalogPanel';

const TestCatalog = () => {
  const [project, setProject] = useState({
    _id: 'test-project-id',
    title: 'Test Project',
    characters: [],
    locations: [],
    props: [],
    castMembers: [],
    crewMembers: []
  });

  const handleUpdateProject = (updatedProject) => {
    console.log('🔄 Project Updated:', {
      characters: updatedProject.characters?.length || 0,
      locations: updatedProject.locations?.length || 0,
      props: updatedProject.props?.length || 0,
      castMembers: updatedProject.castMembers?.length || 0,
      crewMembers: updatedProject.crewMembers?.length || 0
    });
    setProject(updatedProject);
  };

  return (
    <div style={{ height: '100vh' }}>
      <h1 style={{ padding: '20px', margin: 0, background: '#f5f5f5' }}>
        Catalog Panel Test - Check Cast & Crew Modal Title
      </h1>
      <div style={{ height: 'calc(100vh - 80px)' }}>
        <CatalogPanel 
          project={project}
          onUpdateProject={handleUpdateProject}
        />
      </div>
    </div>
  );
};

export default TestCatalog;