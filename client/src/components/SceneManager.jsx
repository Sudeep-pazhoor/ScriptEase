import { useState } from 'react';

const SceneManager = ({ scenes, activeScene, setActiveScene, onAddScene, onDeleteScene }) => {
  const [showSceneList, setShowSceneList] = useState(false);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{ position: 'relative' }}>
        <button 
          className="btn btn-secondary btn-sm"
          onClick={() => setShowSceneList(!showSceneList)}
        >
          Scene {scenes[activeScene]?.sceneNumber || 1} ▼
        </button>
        
        {showSceneList && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '0',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-primary)',
            borderRadius: '6px',
            boxShadow: '0 4px 12px var(--shadow-medium)',
            zIndex: 1000,
            minWidth: '200px',
            maxHeight: '300px',
            overflowY: 'auto',
            marginTop: '4px'
          }}>
            {scenes.map((scene, index) => (
              <div
                key={index}
                className={`nav-item ${index === activeScene ? 'active' : ''}`}
                onClick={() => {
                  setActiveScene(index);
                  setShowSceneList(false);
                }}
                style={{ 
                  padding: '8px 12px', 
                  fontSize: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div>Scene {scene.sceneNumber}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {scene.intExt}. {scene.location} - {scene.timeOfDay}
                  </div>
                </div>
                {scenes.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteScene(index);
                      setShowSceneList(false);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      padding: '2px'
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
            <div
              className="nav-item"
              onClick={() => {
                onAddScene();
                setShowSceneList(false);
              }}
              style={{ 
                padding: '8px 12px', 
                fontSize: '14px',
                borderTop: '1px solid var(--border-primary)',
                color: 'var(--bg-accent)'
              }}
            >
              + Add New Scene
            </div>
          </div>
        )}
      </div>
      
      <div style={{ display: 'flex', gap: '8px' }}>
        <button className="btn btn-ghost btn-sm">↶ Undo</button>
        <button className="btn btn-ghost btn-sm">↷ Redo</button>
      </div>
      
      <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
        <button className="btn btn-ghost btn-sm">🔍 Find</button>
        <button className="btn btn-ghost btn-sm">📝 Comments</button>
        <button className="btn btn-ghost btn-sm">🎨 Highlight</button>
      </div>
    </div>
  );
};

export default SceneManager;