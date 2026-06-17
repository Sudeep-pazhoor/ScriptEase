import React, { useState } from 'react';
import SynopsisEditor from './components/SynopsisEditor';

const TestSynopsis = () => {
  const [project, setProject] = useState({
    title: 'Test Project',
    synopsis: '<p>This is a test synopsis. You can edit this content and it should work like Google Docs.</p><p>Try typing, copying, pasting, and using the formatting tools.</p>'
  });

  const [formatting, setFormatting] = useState({
    fontFamily: 'Times New Roman',
    fontSize: 14,
    lineSpacing: 1.5
  });

  const handleUpdateProject = (updatedProject) => {
    setProject(updatedProject);
    if (updatedProject.formatting) {
      setFormatting(updatedProject.formatting);
    }
  };

  return (
    <div style={{ height: '100vh', padding: '20px' }}>
      <h1>Synopsis Editor Test</h1>
      <div style={{ height: 'calc(100vh - 100px)', border: '1px solid #ccc', borderRadius: '8px' }}>
        <SynopsisEditor 
          project={project}
          onUpdateProject={handleUpdateProject}
          formatting={formatting}
        />
      </div>
    </div>
  );
};

export default TestSynopsis;