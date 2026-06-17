import { useState, useCallback } from 'react';
import DocEditor from './DocEditor';

// ── Storyboard Rich-Text Editor ────────────────────────────────
// Each shot has: image, shotType, cameraAngle, and a rich-text "paper" description.
// The paper uses the new DocEditor component which properly splits content across pages.

const SHOT_TYPES = [
  { value: 'extreme-wide',  label: 'Extreme Wide Shot' },
  { value: 'wide',          label: 'Wide Shot' },
  { value: 'medium-wide',   label: 'Medium Wide Shot' },
  { value: 'medium',        label: 'Medium Shot' },
  { value: 'medium-close',  label: 'Medium Close-up' },
  { value: 'close',         label: 'Close-up' },
  { value: 'extreme-close', label: 'Extreme Close-up' },
];

const CAMERA_ANGLES = [
  { value: 'eye-level',  label: 'Eye Level' },
  { value: 'high',       label: 'High Angle' },
  { value: 'low',        label: 'Low Angle' },
  { value: 'birds-eye',  label: "Bird's Eye" },
  { value: 'worms-eye',  label: "Worm's Eye" },
  { value: 'dutch',      label: 'Dutch Angle' },
];

// ── Main StoryboardPanel ───────────────────────────────────
const StoryboardPanel = ({ scenes, activeScene, setActiveScene, onUpdateScene }) => {
  const [selectedShot, setSelectedShot] = useState(null);
  const [language, setLanguage]         = useState('English');
  const [view, setView]                 = useState('grid'); // 'grid' | 'paper'

  const currentScene  = scenes[activeScene];
  const storyboard    = currentScene?.storyboard || [];

  const addShot = () => {
    const newShot = {
      id: Date.now(),
      imageUrl:    '',
      description: '',
      notes:       '',
      shotType:    'medium',
      cameraAngle: 'eye-level',
    };
    const updated = [...storyboard, newShot];
    onUpdateScene(activeScene, { storyboard: updated });
    setSelectedShot(updated.length - 1);
    setView('paper');
  };

  const updateShot = useCallback((shotIndex, updates) => {
    const updated = storyboard.map((s, i) => i === shotIndex ? { ...s, ...updates } : s);
    onUpdateScene(activeScene, { storyboard: updated });
  }, [storyboard, activeScene, onUpdateScene]);

  const deleteShot = (shotIndex) => {
    const updated = storyboard.filter((_, i) => i !== shotIndex);
    onUpdateScene(activeScene, { storyboard: updated });
    setSelectedShot(null);
    setView('grid');
  };

  const shot = selectedShot !== null ? storyboard[selectedShot] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Header bar ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 20px', background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-primary)', flexShrink: 0, flexWrap: 'wrap'
      }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginRight: 4 }}>
          🎬 Storyboard
        </span>

        {/* Scene selector */}
        <select className="form-select" value={activeScene}
          onChange={(e) => { setActiveScene(parseInt(e.target.value)); setSelectedShot(null); setView('grid'); }}
          style={{ maxWidth: 220 }}
        >
          {scenes.map((s, i) => (
            <option key={i} value={i}>Scene {s.sceneNumber}: {s.location || 'Untitled'}</option>
          ))}
        </select>

        {/* View toggle */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button className={`btn btn-sm ${view === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setView('grid')}>⊞ Shots</button>
          {shot && (
            <button className={`btn btn-sm ${view === 'paper' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setView('paper')}>📄 Paper</button>
          )}
        </div>

        {/* Language toggle */}
        <select className="toolbar-select" value={language} onChange={(e) => setLanguage(e.target.value)}
          style={{ marginLeft: 4 }}>
          <option value="English">English</option>
          <option value="Malayalam">മലയാളം</option>
        </select>

        <button className="btn btn-primary btn-sm" onClick={addShot} style={{ marginLeft: 'auto' }}>
          + Add Shot
        </button>
      </div>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* Shot grid (always visible in grid view; sidebar in paper view) */}
        <div style={{
          width: view === 'paper' ? 220 : '100%',
          overflowY: 'auto',
          padding: 16,
          borderRight: view === 'paper' ? '1px solid var(--border-primary)' : 'none',
          flexShrink: 0,
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: view === 'paper'
              ? '1fr'
              : 'repeat(auto-fill, minmax(160px, 1fr))',
            gap: 12,
          }}>
            {storyboard.map((s, i) => (
              <div key={s.id ?? i}
                className={`storyboard-item ${selectedShot === i ? 'active' : ''}`}
                style={{ border: selectedShot === i ? '2px solid var(--gold-bright)' : undefined }}
                onClick={() => { setSelectedShot(i); setView('paper'); }}
              >
                <div className="storyboard-thumbnail" style={{ height: view === 'paper' ? 70 : 100 }}>
                  {s.imageUrl
                    ? <img src={s.imageUrl} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} />
                    : <div style={{ textAlign:'center' }}>
                        <div style={{ fontSize: 20 }}>🎬</div>
                        <div style={{ fontSize: 10, marginTop: 4, color:'var(--text-muted)' }}>
                          Shot {i + 1}
                        </div>
                      </div>
                  }
                </div>
                <div className="storyboard-info">
                  <div className="storyboard-title" style={{ fontSize: 11 }}>
                    {s.shotType?.replace(/-/g,' ').toUpperCase()}
                  </div>
                  <div className="storyboard-description" style={{ fontSize: 10 }}>
                    {s.description || 'No description'}
                  </div>
                </div>
              </div>
            ))}

            {/* Add shot card */}
            <div className="storyboard-item"
              onClick={addShot}
              style={{ border:'2px dashed var(--border-secondary)', cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center',
                minHeight: view === 'paper' ? 80 : 160 }}
            >
              <div style={{ textAlign:'center', color:'var(--text-secondary)' }}>
                <div style={{ fontSize: 24 }}>+</div>
                <div style={{ fontSize: 11 }}>Add Shot</div>
              </div>
            </div>
          </div>
        </div>

        {/* Paper editor + shot details (only in paper view) */}
        {view === 'paper' && shot && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>

            {/* Shot meta */}
            <div style={{
              display:'flex', gap:10, alignItems:'center', flexWrap:'wrap',
              padding:'8px 16px', background:'var(--bg-primary)',
              borderBottom:'1px solid var(--border-primary)', flexShrink: 0
            }}>
              <span style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)' }}>
                Shot {selectedShot + 1}
              </span>

              <select className="form-select" style={{ maxWidth:180 }}
                value={shot.shotType || 'medium'}
                onChange={(e) => updateShot(selectedShot, { shotType: e.target.value })}
              >
                {SHOT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>

              <select className="form-select" style={{ maxWidth:160 }}
                value={shot.cameraAngle || 'eye-level'}
                onChange={(e) => updateShot(selectedShot, { cameraAngle: e.target.value })}
              >
                {CAMERA_ANGLES.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>

              <input className="form-input" style={{ maxWidth:260 }}
                placeholder="Short description…"
                value={shot.description || ''}
                onChange={(e) => updateShot(selectedShot, { description: e.target.value })}
              />

              {/* Image upload */}
              <input type="file" id={`sb-img-${selectedShot}`} accept="image/*"
                style={{ display:'none' }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) updateShot(selectedShot, { imageUrl: URL.createObjectURL(file) });
                }}
              />
              <button className="btn btn-secondary btn-sm"
                onClick={() => document.getElementById(`sb-img-${selectedShot}`)?.click()}>
                📷 Image
              </button>

              {shot.imageUrl && (
                <button className="btn btn-ghost btn-sm" style={{ color:'#dc3545' }}
                  onClick={() => updateShot(selectedShot, { imageUrl: '' })}>Remove</button>
              )}

              <button className="btn btn-ghost btn-sm" style={{ color:'#dc3545', marginLeft:'auto' }}
                onClick={() => deleteShot(selectedShot)}>
                🗑 Delete Shot
              </button>
            </div>

            {/* Reference image strip */}
            {shot.imageUrl && (
              <div style={{ padding:'8px 16px', background:'var(--bg-secondary)', borderBottom:'1px solid var(--border-primary)', flexShrink:0 }}>
                <img src={shot.imageUrl} alt="reference"
                  style={{ height:100, borderRadius:4, border:'1px solid var(--border-primary)', objectFit:'cover' }} />
              </div>
            )}

            {/* Rich paper editor */}
            <div style={{ flex:1, position:'relative', overflow:'hidden', minHeight:0 }}>
              <DocEditor
                key={`shot-${selectedShot}`}
                initialHTML={shot.notes || ''}
                language={language}
                onSave={(html) => updateShot(selectedShot, { notes: html })}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryboardPanel;
