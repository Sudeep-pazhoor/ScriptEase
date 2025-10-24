import { useState } from 'react';

const StoryboardPanel = ({ scenes, activeScene, setActiveScene, onUpdateScene }) => {
  const [selectedShot, setSelectedShot] = useState(null);
  const [showAddShot, setShowAddShot] = useState(false);

  const currentScene = scenes[activeScene];
  const storyboard = currentScene?.storyboard || [];

  const addStoryboardShot = () => {
    const newShot = {
      imageUrl: '',
      description: '',
      shotType: 'medium',
      cameraAngle: 'eye-level'
    };
    
    const updatedStoryboard = [...storyboard, newShot];
    onUpdateScene(activeScene, { storyboard: updatedStoryboard });
    setSelectedShot(updatedStoryboard.length - 1);
    setShowAddShot(false);
  };

  const updateShot = (shotIndex, updates) => {
    const updatedStoryboard = storyboard.map((shot, index) =>
      index === shotIndex ? { ...shot, ...updates } : shot
    );
    onUpdateScene(activeScene, { storyboard: updatedStoryboard });
  };

  const deleteShot = (shotIndex) => {
    const updatedStoryboard = storyboard.filter((_, index) => index !== shotIndex);
    onUpdateScene(activeScene, { storyboard: updatedStoryboard });
    setSelectedShot(null);
  };

  const shotTypes = [
    { value: 'extreme-wide', label: 'Extreme Wide Shot' },
    { value: 'wide', label: 'Wide Shot' },
    { value: 'medium-wide', label: 'Medium Wide Shot' },
    { value: 'medium', label: 'Medium Shot' },
    { value: 'medium-close', label: 'Medium Close-up' },
    { value: 'close', label: 'Close-up' },
    { value: 'extreme-close', label: 'Extreme Close-up' }
  ];

  const cameraAngles = [
    { value: 'eye-level', label: 'Eye Level' },
    { value: 'high', label: 'High Angle' },
    { value: 'low', label: 'Low Angle' },
    { value: 'birds-eye', label: 'Bird\'s Eye' },
    { value: 'worms-eye', label: 'Worm\'s Eye' },
    { value: 'dutch', label: 'Dutch Angle' }
  ];

  return (
    <div className="editor-main" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Storyboard - Scene {currentScene?.sceneNumber}</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select
            className="form-select"
            value={activeScene}
            onChange={(e) => setActiveScene(parseInt(e.target.value))}
            style={{ width: '200px' }}
          >
            {scenes.map((scene, index) => (
              <option key={index} value={index}>
                Scene {scene.sceneNumber}: {scene.location}
              </option>
            ))}
          </select>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddShot(true)}
          >
            + Add Shot
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '24px', height: 'calc(100vh - 200px)' }}>
        {/* Storyboard Grid */}
        <div style={{ flex: 2, overflowY: 'auto' }}>
          <div className="storyboard-grid" style={{ 
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            {storyboard.map((shot, index) => (
              <div
                key={index}
                className={`storyboard-item ${selectedShot === index ? 'active' : ''}`}
                onClick={() => setSelectedShot(index)}
                style={{
                  border: selectedShot === index ? '2px solid var(--bg-accent)' : '1px solid var(--border-primary)'
                }}
              >
                <div className="storyboard-thumbnail" style={{ height: '120px' }}>
                  {shot.imageUrl ? (
                    <img 
                      src={shot.imageUrl} 
                      alt={`Shot ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div>
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎬</div>
                      <div style={{ fontSize: '12px' }}>Shot {index + 1}</div>
                    </div>
                  )}
                </div>
                <div className="storyboard-info">
                  <div className="storyboard-title">
                    {shot.shotType.replace('-', ' ').toUpperCase()}
                  </div>
                  <div className="storyboard-description">
                    {shot.description || 'No description'}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Add Shot Button */}
            <div
              className="storyboard-item"
              onClick={() => setShowAddShot(true)}
              style={{
                border: '2px dashed var(--border-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '180px'
              }}
            >
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>+</div>
                <div>Add Shot</div>
              </div>
            </div>
          </div>
        </div>

        {/* Shot Details Panel */}
        {selectedShot !== null && (
          <div style={{ 
            flex: 1, 
            background: 'var(--bg-secondary)', 
            padding: '20px', 
            borderRadius: '8px',
            maxHeight: '100%',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>Shot {selectedShot + 1} Details</h3>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => deleteShot(selectedShot)}
                style={{ color: '#dc3545' }}
              >
                🗑️ Delete
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Shot Type</label>
              <select
                className="form-select"
                value={storyboard[selectedShot]?.shotType || 'medium'}
                onChange={(e) => updateShot(selectedShot, { shotType: e.target.value })}
              >
                {shotTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Camera Angle</label>
              <select
                className="form-select"
                value={storyboard[selectedShot]?.cameraAngle || 'eye-level'}
                onChange={(e) => updateShot(selectedShot, { cameraAngle: e.target.value })}
              >
                {cameraAngles.map(angle => (
                  <option key={angle.value} value={angle.value}>
                    {angle.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-input form-textarea"
                value={storyboard[selectedShot]?.description || ''}
                onChange={(e) => updateShot(selectedShot, { description: e.target.value })}
                placeholder="Describe this shot..."
                rows="4"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Reference Image</label>
              <input
                type="url"
                className="form-input"
                value={storyboard[selectedShot]?.imageUrl || ''}
                onChange={(e) => updateShot(selectedShot, { imageUrl: e.target.value })}
                placeholder="Image URL or upload"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Upload Image</label>
              <input
                type="file"
                id="storyboard-upload"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const imageUrl = URL.createObjectURL(file);
                    updateShot(selectedShot, { imageUrl });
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
                  cursor: 'pointer'
                }}
                onClick={() => document.getElementById('storyboard-upload').click()}
              >
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>📷</div>
                <div style={{ fontSize: '12px' }}>
                  Drop image here or click to upload
                </div>
                <div style={{ fontSize: '10px', marginTop: '4px', opacity: 0.7 }}>
                  JPG, PNG, GIF (Max 5MB)
                </div>
              </div>
              
              {storyboard[selectedShot]?.imageUrl && (
                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                  <img 
                    src={storyboard[selectedShot].imageUrl}
                    alt="Storyboard preview"
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '150px', 
                      borderRadius: '4px',
                      border: '1px solid var(--border-primary)'
                    }}
                  />
                  <div style={{ marginTop: '8px' }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => updateShot(selectedShot, { imageUrl: '' })}
                      style={{ color: '#dc3545' }}
                    >
                      🗑️ Remove Image
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Shot Modal */}
      {showAddShot && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'var(--bg-primary)',
            padding: '24px',
            borderRadius: '8px',
            width: '400px',
            maxWidth: '90vw'
          }}>
            <h3 style={{ marginBottom: '20px' }}>Add New Shot</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Add a new shot to Scene {currentScene?.sceneNumber}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowAddShot(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={addStoryboardShot}
              >
                Add Shot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryboardPanel;