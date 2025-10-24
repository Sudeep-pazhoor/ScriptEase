import { useState } from 'react';

const CatalogPanel = ({ project, onUpdateProject }) => {
  const [activeSection, setActiveSection] = useState('characters');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const sections = [
    { id: 'characters', label: 'Characters', icon: '👥' },
    { id: 'locations', label: 'Locations', icon: '📍' },
    { id: 'props', label: 'Props', icon: '🎭' },
    { id: 'cast-crew', label: 'Cast & Crew', icon: '🎬' }
  ];

  const [formData, setFormData] = useState({});

  const addNewItem = (type, data) => {
    const updatedProject = { ...project };
    
    switch (type) {
      case 'characters':
        updatedProject.characters = [...(project.characters || []), {
          id: Date.now(),
          name: data.name || 'New Character',
          description: data.description || '',
          age: data.age || '',
          role: data.role || 'supporting',
          notes: data.notes || '',
          imageUrl: data.imageUrl || ''
        }];
        break;
      case 'locations':
        updatedProject.locations = [...(project.locations || []), {
          id: Date.now(),
          name: data.name || 'New Location',
          description: data.description || '',
          address: data.address || '',
          type: data.type || 'location',
          notes: data.notes || ''
        }];
        break;
      case 'props':
        updatedProject.props = [...(project.props || []), {
          id: Date.now(),
          name: data.name || 'New Prop',
          description: data.description || '',
          category: data.category || '',
          source: data.source || '',
          notes: data.notes || ''
        }];
        break;
      case 'cast-crew':
        if (data.type === 'cast') {
          updatedProject.castMembers = [...(project.castMembers || []), {
            id: Date.now(),
            characterId: data.characterId || '',
            actorName: data.actorName || 'New Actor',
            contactInfo: data.contactInfo || '',
            notes: data.notes || ''
          }];
        } else {
          updatedProject.crewMembers = [...(project.crewMembers || []), {
            id: Date.now(),
            name: data.name || 'New Crew Member',
            role: data.role || '',
            email: data.email || '',
            phone: data.phone || '',
            department: data.department || '',
            notes: data.notes || ''
          }];
        }
        break;
    }
    
    onUpdateProject(updatedProject);
    setShowAddModal(false);
    setEditingItem(null);
    setFormData({});
  };

  const deleteItem = (type, id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    const updatedProject = { ...project };
    
    switch (type) {
      case 'characters':
        updatedProject.characters = (project.characters || []).filter(item => item.id !== id);
        break;
      case 'locations':
        updatedProject.locations = (project.locations || []).filter(item => item.id !== id);
        break;
      case 'props':
        updatedProject.props = (project.props || []).filter(item => item.id !== id);
        break;
      case 'cast':
        updatedProject.castMembers = (project.castMembers || []).filter(item => item.id !== id);
        break;
      case 'crew':
        updatedProject.crewMembers = (project.crewMembers || []).filter(item => item.id !== id);
        break;
    }
    
    onUpdateProject(updatedProject);
  };

  const renderCharacters = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {(project.characters || []).map((character, index) => (
          <div key={index} className="storyboard-item" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{character.name}</h4>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setFormData(character);
                    setEditingItem({ type: 'characters', id: character.id, data: character });
                    setShowAddModal(true);
                  }}
                >
                  ✏️
                </button>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => deleteItem('characters', character.id)}
                  style={{ color: '#dc3545' }}
                >
                  🗑️
                </button>
              </div>
            </div>
            
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span style={{ 
                background: character.role === 'lead' ? '#28a745' : character.role === 'supporting' ? '#ffc107' : '#6c757d',
                color: 'white',
                padding: '2px 6px',
                borderRadius: '10px',
                fontSize: '10px',
                textTransform: 'uppercase'
              }}>
                {character.role}
              </span>
              {character.age && <span style={{ marginLeft: '8px' }}>Age: {character.age}</span>}
            </div>
            
            {character.description && (
              <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                {character.description}
              </p>
            )}
            
            {character.notes && (
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                {character.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderLocations = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {(project.locations || []).map((location, index) => (
          <div key={index} className="storyboard-item" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{location.name}</h4>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => setEditingItem({ type: 'locations', index, data: location })}
                >
                  ✏️
                </button>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => deleteItem('locations', index)}
                  style={{ color: '#dc3545' }}
                >
                  🗑️
                </button>
              </div>
            </div>
            
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span style={{ 
                background: location.type === 'studio' ? '#007bff' : location.type === 'location' ? '#28a745' : '#ffc107',
                color: 'white',
                padding: '2px 6px',
                borderRadius: '10px',
                fontSize: '10px',
                textTransform: 'uppercase'
              }}>
                {location.type}
              </span>
            </div>
            
            {location.address && (
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                📍 {location.address}
              </p>
            )}
            
            {location.description && (
              <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                {location.description}
              </p>
            )}
            
            {location.notes && (
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                {location.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderProps = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {(project.props || []).map((prop, index) => (
          <div key={index} className="storyboard-item" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{prop.name}</h4>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => setEditingItem({ type: 'props', index, data: prop })}
                >
                  ✏️
                </button>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => deleteItem('props', index)}
                  style={{ color: '#dc3545' }}
                >
                  🗑️
                </button>
              </div>
            </div>
            
            {prop.category && (
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Category: {prop.category}
              </div>
            )}
            
            {prop.source && (
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Source: {prop.source}
              </div>
            )}
            
            {prop.description && (
              <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                {prop.description}
              </p>
            )}
            
            {prop.notes && (
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                {prop.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCastCrew = () => (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Cast Members</h3>
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => {
              setFormData({ type: 'cast' });
              setShowAddModal(true);
            }}
          >
            + Add Cast Member
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {(project.castMembers || []).map((cast, index) => (
            <div key={cast.id || index} className="storyboard-item" style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: cast.imageUrl ? `url(${cast.imageUrl})` : 'var(--bg-tertiary)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    {!cast.imageUrl && '👤'}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{cast.actorName}</h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0' }}>
                      Age: {cast.age || 'N/A'}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button 
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setFormData({ ...cast, type: 'cast' });
                      setEditingItem({ type: 'cast', id: cast.id, data: cast });
                      setShowAddModal(true);
                    }}
                  >
                    ✏️
                  </button>
                  <button 
                    className="btn btn-ghost btn-sm"
                    onClick={() => deleteItem('cast', cast.id)}
                    style={{ color: '#dc3545' }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
              
              <div style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                <strong>Character:</strong> {cast.characterName || 'N/A'}
              </div>
              
              {cast.contactInfo && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  📞 {cast.contactInfo}
                </div>
              )}
              
              {cast.scheduleStart && cast.scheduleEnd && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  📅 {cast.scheduleStart} - {cast.scheduleEnd}
                </div>
              )}
              
              {cast.notes && (
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '8px' }}>
                  {cast.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Crew Members</h3>
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => {
              setFormData({ type: 'crew' });
              setShowAddModal(true);
            }}
          >
            + Add Crew Member
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {(project.crewMembers || []).map((crew, index) => (
            <div key={crew.id || index} className="storyboard-item" style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: crew.imageUrl ? `url(${crew.imageUrl})` : 'var(--bg-tertiary)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    {!crew.imageUrl && '👷'}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{crew.name}</h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0' }}>
                      {crew.role} - {crew.department}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button 
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setFormData({ ...crew, type: 'crew' });
                      setEditingItem({ type: 'crew', id: crew.id, data: crew });
                      setShowAddModal(true);
                    }}
                  >
                    ✏️
                  </button>
                  <button 
                    className="btn btn-ghost btn-sm"
                    onClick={() => deleteItem('crew', crew.id)}
                    style={{ color: '#dc3545' }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
              
              {crew.email && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  📧 {crew.email}
                </div>
              )}
              
              {crew.phone && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  📞 {crew.phone}
                </div>
              )}
              
              {crew.scheduleStart && crew.scheduleEnd && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  📅 {crew.scheduleStart} - {crew.scheduleEnd}
                </div>
              )}
              
              {crew.notes && (
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '8px' }}>
                  {crew.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="editor-main" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Production Catalog</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Add {sections.find(s => s.id === activeSection)?.label.slice(0, -1)}
        </button>
      </div>

      <div className="panel-tabs" style={{ marginBottom: '24px' }}>
        {sections.map(section => (
          <button
            key={section.id}
            className={`panel-tab ${activeSection === section.id ? 'active' : ''}`}
            onClick={() => setActiveSection(section.id)}
          >
            <span style={{ marginRight: '8px' }}>{section.icon}</span>
            {section.label}
          </button>
        ))}
      </div>

      <div style={{ overflowY: 'auto', height: 'calc(100vh - 250px)' }}>
        {activeSection === 'characters' && renderCharacters()}
        {activeSection === 'locations' && renderLocations()}
        {activeSection === 'props' && renderProps()}
        {activeSection === 'cast-crew' && renderCastCrew()}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingItem) && (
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
            width: '500px',
            maxWidth: '90vw',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginBottom: '20px' }}>
              {editingItem ? 'Edit' : 'Add'} {sections.find(s => s.id === activeSection)?.label.slice(0, -1)}
            </h3>
            
            {/* Dynamic Form Content */}
            {activeSection === 'characters' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Character Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter character name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.age || ''}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="Character age"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={formData.role || 'supporting'}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="lead">Lead</option>
                    <option value="supporting">Supporting</option>
                    <option value="background">Background</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Character description"
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes"
                    rows="2"
                  />
                </div>
              </div>
            )}

            {activeSection === 'locations' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Location Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter location name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Location address"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select
                    className="form-select"
                    value={formData.type || 'location'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="location">Location</option>
                    <option value="studio">Studio</option>
                    <option value="green_screen">Green Screen</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Location description"
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes"
                    rows="2"
                  />
                </div>
              </div>
            )}

            {activeSection === 'props' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Prop Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter prop name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.category || ''}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Prop category"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Source</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.source || ''}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    placeholder="Where to get this prop"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Prop description"
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes"
                    rows="2"
                  />
                </div>
              </div>
            )}

            {activeSection === 'cast-crew' && formData.type === 'cast' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Actor Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.actorName || ''}
                    onChange={(e) => setFormData({ ...formData, actorName: e.target.value })}
                    placeholder="Enter actor name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Character Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.characterName || ''}
                    onChange={(e) => setFormData({ ...formData, characterName: e.target.value })}
                    placeholder="Character they're playing"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.age || ''}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="Actor age"
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Schedule Start</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.scheduleStart || ''}
                      onChange={(e) => setFormData({ ...formData, scheduleStart: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Schedule End</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.scheduleEnd || ''}
                      onChange={(e) => setFormData({ ...formData, scheduleEnd: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Info</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.contactInfo || ''}
                    onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
                    placeholder="Phone number or email"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes"
                    rows="2"
                  />
                </div>
              </div>
            )}

            {activeSection === 'cast-crew' && formData.type === 'crew' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter crew member name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.role || ''}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g., Director, Cinematographer"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select
                    className="form-select"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="">Select Department</option>
                    <option value="Direction">Direction</option>
                    <option value="Camera">Camera</option>
                    <option value="Sound">Sound</option>
                    <option value="Lighting">Lighting</option>
                    <option value="Art">Art</option>
                    <option value="Costume">Costume</option>
                    <option value="Makeup">Makeup</option>
                    <option value="Production">Production</option>
                    <option value="Post-Production">Post-Production</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Schedule Start</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.scheduleStart || ''}
                      onChange={(e) => setFormData({ ...formData, scheduleStart: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Schedule End</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.scheduleEnd || ''}
                      onChange={(e) => setFormData({ ...formData, scheduleEnd: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Email address"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Phone number"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes"
                    rows="2"
                  />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingItem(null);
                  setFormData({});
                }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => addNewItem(activeSection, formData)}
                disabled={!formData.name}
              >
                {editingItem ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogPanel;