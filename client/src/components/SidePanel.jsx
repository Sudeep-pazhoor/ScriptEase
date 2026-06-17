import { useState } from 'react';

const SidePanel = ({ activeTab, setActiveTab, scene, project, onUpdateScene, onUpdateProject, activeView }) => {
  const [newCharacter, setNewCharacter] = useState('');
  const [newProp, setNewProp] = useState('');

  // Different tabs for different views
  const getTabsForView = () => {
    if (activeView === 'synopsis') {
      return [{ id: 'notes', label: 'Notes' }];
    }
    return [
      { id: 'scene-info', label: 'Scene Info' },
      { id: 'notes', label: 'Notes' },
      { id: 'references', label: 'References' }
    ];
  };

  const tabs = getTabsForView();

  const addCharacter = () => {
    if (newCharacter.trim()) {
      const updatedCharacters = [...(scene.characters || []), newCharacter.trim()];
      onUpdateScene({ characters: updatedCharacters });
      setNewCharacter('');
    }
  };

  const removeCharacter = (index) => {
    const updatedCharacters = scene.characters.filter((_, i) => i !== index);
    onUpdateScene({ characters: updatedCharacters });
  };

  const addProp = () => {
    if (newProp.trim()) {
      const updatedProps = [...(scene.props || []), newProp.trim()];
      onUpdateScene({ props: updatedProps });
      setNewProp('');
    }
  };

  const removeProp = (index) => {
    const updatedProps = scene.props.filter((_, i) => i !== index);
    onUpdateScene({ props: updatedProps });
  };

  return (
    <div className="side-panel">
      <div className="panel-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`panel-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >

            {tab.label}
          </button>
        ))}
      </div>
      
      <div className="panel-content">
        {activeTab === 'scene-info' && (
          <div>
            <div className="form-group">
              <label className="form-label">Scene Title</label>
              <input
                type="text"
                className="form-input"
                value={scene?.title || ''}
                onChange={(e) => onUpdateScene({ title: e.target.value })}
                placeholder="Enter scene title"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                value={scene?.location || ''}
                onChange={(e) => onUpdateScene({ location: e.target.value })}
                placeholder="e.g., COFFEE SHOP"
              />
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">INT/EXT</label>
                <select
                  className="form-select"
                  value={scene?.intExt || 'INT'}
                  onChange={(e) => onUpdateScene({ intExt: e.target.value })}
                >
                  <option value="INT">INT</option>
                  <option value="EXT">EXT</option>
                </select>
              </div>
              
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Time</label>
                <select
                  className="form-select"
                  value={scene?.timeOfDay || 'DAY'}
                  onChange={(e) => onUpdateScene({ timeOfDay: e.target.value })}
                >
                  <option value="DAY">DAY</option>
                  <option value="NIGHT">NIGHT</option>
                  <option value="DAWN">DAWN</option>
                  <option value="DUSK">DUSK</option>
                  <option value="CONTINUOUS">CONTINUOUS</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-input form-textarea"
                value={scene?.description || ''}
                onChange={(e) => onUpdateScene({ description: e.target.value })}
                placeholder="Brief scene description"
                rows="3"
              />
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Duration</label>
                <input
                  type="text"
                  className="form-input"
                  value={scene?.duration || '00:00'}
                  onChange={(e) => onUpdateScene({ duration: e.target.value })}
                  placeholder="00:00"
                />
              </div>
              
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Pages</label>
                <input
                  type="text"
                  className="form-input"
                  value={scene?.pages || '1/8'}
                  onChange={(e) => onUpdateScene({ pages: e.target.value })}
                  placeholder="1/8"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={scene?.status || 'draft'}
                onChange={(e) => onUpdateScene({ status: e.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="review">Review</option>
                <option value="approved">Approved</option>
                <option value="locked">Locked</option>
              </select>
            </div>
            
            {/* Characters in Scene */}
            <div className="form-group">
              <label className="form-label">Characters in Scene</label>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  value={newCharacter}
                  onChange={(e) => setNewCharacter(e.target.value)}
                  placeholder="Add character"
                  onKeyPress={(e) => e.key === 'Enter' && addCharacter()}
                  style={{ flex: 1 }}
                />
                <button className="btn btn-primary btn-sm" onClick={addCharacter}>
                  +
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {(scene?.characters || []).map((character, index) => (
                  <span
                    key={index}
                    style={{
                      background: 'var(--bg-accent)',
                      color: 'var(--text-accent)',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {character}
                    <button
                      onClick={() => removeCharacter(index)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-accent)',
                        cursor: 'pointer',
                        padding: '0',
                        fontSize: '10px'
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
            
            {/* Props in Scene */}
            <div className="form-group">
              <label className="form-label">Props in Scene</label>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  value={newProp}
                  onChange={(e) => setNewProp(e.target.value)}
                  placeholder="Add prop"
                  onKeyPress={(e) => e.key === 'Enter' && addProp()}
                  style={{ flex: 1 }}
                />
                <button className="btn btn-primary btn-sm" onClick={addProp}>
                  +
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {(scene?.props || []).map((prop, index) => (
                  <span
                    key={index}
                    style={{
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      border: '1px solid var(--border-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {prop}
                    <button
                      onClick={() => removeProp(index)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '0',
                        fontSize: '10px'
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'notes' && (
          <div>
            {activeView !== 'synopsis' && (
              <div style={{ 
                background: 'var(--bg-tertiary)', 
                padding: '8px 12px', 
                borderRadius: '4px', 
                marginBottom: '12px',
                fontSize: '12px',
                color: 'var(--text-secondary)'
              }}>
                Notes for Scene {scene?.sceneNumber} - {scene?.title}
              </div>
            )}
            
            {activeView === 'synopsis' && (
              <div style={{ 
                background: 'var(--bg-tertiary)', 
                padding: '8px 12px', 
                borderRadius: '4px', 
                marginBottom: '12px',
                fontSize: '12px',
                color: 'var(--text-secondary)'
              }}>
                Synopsis Notes
              </div>
            )}
            
            {activeView === 'synopsis' ? (
              <div className="form-group">
                <label className="form-label">Synopsis Notes</label>
                <textarea
                  className="form-input form-textarea"
                  value={project?.synopsisNotes || ''}
                  onChange={(e) => onUpdateProject({ ...project, synopsisNotes: e.target.value })}
                  placeholder="Add notes about your synopsis..."
                  rows="15"
                  style={{ minHeight: '400px' }}
                />
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Scene Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={scene?.notes || ''}
                    onChange={(e) => onUpdateScene({ notes: e.target.value })}
                    placeholder="Add notes about this scene..."
                    rows="8"
                    style={{ minHeight: '200px' }}
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Director's Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={scene?.directorNotes || ''}
                    onChange={(e) => onUpdateScene({ directorNotes: e.target.value })}
                    placeholder="Director's vision, camera angles, mood..."
                    rows="4"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Production Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={scene?.productionNotes || ''}
                    onChange={(e) => onUpdateScene({ productionNotes: e.target.value })}
                    placeholder="Equipment needed, special requirements..."
                    rows="4"
                  />
                </div>
              </>
            )}
          </div>
        )}
        
        {activeTab === 'references' && (
          <div>
            <div style={{ 
              background: 'var(--bg-tertiary)', 
              padding: '8px 12px', 
              borderRadius: '4px', 
              marginBottom: '12px',
              fontSize: '12px',
              color: 'var(--text-secondary)'
            }}>
              References for Scene {scene?.sceneNumber} - {scene?.title}
            </div>
            
            <div className="form-group">
              <label className="form-label">Visual References</label>
              <input
                type="file"
                id="reference-upload"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const files = Array.from(e.target.files);
                  
                  try {
                    const fileList = await Promise.all(files.map(async (file) => {
                      // Create a more robust file object
                      const fileData = {
                        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        url: URL.createObjectURL(file),
                        uploadDate: new Date().toISOString(),
                        file: file // Keep reference to original file
                      };
                      return fileData;
                    }));
                    
                    const existingFiles = scene?.referenceFiles || [];
                    const updatedFiles = [...existingFiles, ...fileList];
                    
                    // Update scene with new files
                    await onUpdateScene({ referenceFiles: updatedFiles });
                    
                    // Clear the input to allow re-uploading the same file
                    e.target.value = '';
                  } catch (error) {
                    console.error('File upload error:', error);
                    alert('Failed to upload files. Please try again.');
                  }
                }}
              />
              <div 
                style={{
                  border: '2px dashed var(--border-secondary)',
                  borderRadius: '6px',
                  padding: '20px',
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  marginBottom: '12px'
                }}
                onClick={() => document.getElementById('reference-upload').click()}
              >
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>Upload</div>
                <div style={{ fontSize: '12px' }}>
                  Drop files here or click to upload
                </div>
                <div style={{ fontSize: '10px', marginTop: '4px', opacity: 0.7 }}>
                  Images, PDFs, Documents (Max 10MB each)
                </div>
              </div>
              
              {/* Uploaded Files List */}
              {scene?.referenceFiles && scene.referenceFiles.length > 0 && (
                <div style={{ marginTop: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '8px' }}>
                    Uploaded Files ({scene.referenceFiles.length})
                  </div>
                  {scene.referenceFiles.map((file, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px',
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: '4px',
                      marginBottom: '4px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '16px' }}>
                          {file.type.startsWith('image/') ? 'IMG' : 
                           file.type.includes('pdf') ? 'PDF' : 'DOC'}
                        </span>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: '500' }}>{file.name}</div>
                          <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                            {(file.size / 1024).toFixed(1)} KB
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {file.type.startsWith('image/') && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => window.open(file.url, '_blank')}
                            title="Preview"
                          >
                            View
                          </button>
                        )}
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={async () => {
                            try {
                              // Revoke the object URL to free memory
                              if (file.url && file.url.startsWith('blob:')) {
                                URL.revokeObjectURL(file.url);
                              }
                              
                              const updatedFiles = scene.referenceFiles.filter((_, i) => i !== index);
                              await onUpdateScene({ referenceFiles: updatedFiles });
                            } catch (error) {
                              console.error('File deletion error:', error);
                              alert('Failed to delete file. Please try again.');
                            }
                          }}
                          style={{ color: '#dc3545' }}
                          title="Delete file"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Reference Links</label>
              <textarea
                className="form-input form-textarea"
                value={scene?.referenceLinks || ''}
                onChange={(e) => onUpdateScene({ referenceLinks: e.target.value })}
                placeholder="Add reference links, research notes, or inspiration..."
                rows="4"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Research Notes</label>
              <textarea
                className="form-input form-textarea"
                value={scene?.researchNotes || ''}
                onChange={(e) => onUpdateScene({ researchNotes: e.target.value })}
                placeholder="Historical context, technical details, character research..."
                rows="4"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Inspiration</label>
              <textarea
                className="form-input form-textarea"
                value={scene?.inspiration || ''}
                onChange={(e) => onUpdateScene({ inspiration: e.target.value })}
                placeholder="Movies, books, art that inspired this scene..."
                rows="3"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidePanel;