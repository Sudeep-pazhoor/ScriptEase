import { useState } from 'react';

const SchedulePanel = ({ project, onUpdateProject }) => {
  const [scheduleItems, setScheduleItems] = useState(project?.schedule || []);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    date: '',
    time: '',
    location: '',
    cast: '',
    crew: '',
    scenes: '',
    notes: '',
    status: 'scheduled'
  });

  const addScheduleItem = () => {
    const updatedSchedule = [...scheduleItems, { ...newItem, id: Date.now() }];
    setScheduleItems(updatedSchedule);
    onUpdateProject({ ...project, schedule: updatedSchedule });
    setNewItem({
      date: '',
      time: '',
      location: '',
      cast: '',
      crew: '',
      scenes: '',
      notes: '',
      status: 'scheduled'
    });
    setShowAddModal(false);
  };

  const updateScheduleItem = (id, updates) => {
    const updatedSchedule = scheduleItems.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    setScheduleItems(updatedSchedule);
    onUpdateProject({ ...project, schedule: updatedSchedule });
  };

  const deleteScheduleItem = (id) => {
    const updatedSchedule = scheduleItems.filter(item => item.id !== id);
    setScheduleItems(updatedSchedule);
    onUpdateProject({ ...project, schedule: updatedSchedule });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#28a745';
      case 'in-progress': return '#ffc107';
      case 'cancelled': return '#dc3545';
      default: return '#007bff';
    }
  };

  return (
    <div className="schedule-panel" style={{ padding: '24px', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Production Schedule</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Add Schedule Item
        </button>
      </div>

      {/* Schedule Table */}
      <div style={{ 
        background: 'var(--bg-primary)', 
        borderRadius: '8px', 
        overflow: 'hidden',
        boxShadow: '0 2px 8px var(--shadow-light)'
      }}>
        {/* Table Header */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '120px 100px 200px 150px 150px 120px 100px 60px',
          gap: '1px',
          background: 'var(--bg-accent)',
          color: 'var(--text-accent)',
          fontWeight: '600',
          fontSize: '12px'
        }}>
          <div style={{ padding: '12px 8px' }}>Date</div>
          <div style={{ padding: '12px 8px' }}>Time</div>
          <div style={{ padding: '12px 8px' }}>Location</div>
          <div style={{ padding: '12px 8px' }}>Cast</div>
          <div style={{ padding: '12px 8px' }}>Crew</div>
          <div style={{ padding: '12px 8px' }}>Scenes</div>
          <div style={{ padding: '12px 8px' }}>Status</div>
          <div style={{ padding: '12px 8px' }}>Actions</div>
        </div>

        {/* Table Body */}
        {scheduleItems.length === 0 ? (
          <div style={{ 
            padding: '40px', 
            textAlign: 'center', 
            color: 'var(--text-secondary)',
            background: 'var(--bg-primary)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📅</div>
            <h3>No schedule items yet</h3>
            <p>Add your first schedule item to start planning your production.</p>
          </div>
        ) : (
          scheduleItems.map((item, index) => (
            <div 
              key={item.id}
              style={{ 
                display: 'grid', 
                gridTemplateColumns: '120px 100px 200px 150px 150px 120px 100px 60px',
                gap: '1px',
                background: index % 2 === 0 ? 'var(--bg-primary)' : 'var(--bg-secondary)',
                fontSize: '12px',
                borderBottom: '1px solid var(--border-primary)'
              }}
            >
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="date"
                  value={item.date}
                  onChange={(e) => updateScheduleItem(item.id, { date: e.target.value })}
                  className="form-input"
                  style={{ fontSize: '11px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="time"
                  value={item.time}
                  onChange={(e) => updateScheduleItem(item.id, { time: e.target.value })}
                  className="form-input"
                  style={{ fontSize: '11px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="text"
                  value={item.location}
                  onChange={(e) => updateScheduleItem(item.id, { location: e.target.value })}
                  className="form-input"
                  placeholder="Location"
                  style={{ fontSize: '11px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="text"
                  value={item.cast}
                  onChange={(e) => updateScheduleItem(item.id, { cast: e.target.value })}
                  className="form-input"
                  placeholder="Cast members"
                  style={{ fontSize: '11px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="text"
                  value={item.crew}
                  onChange={(e) => updateScheduleItem(item.id, { crew: e.target.value })}
                  className="form-input"
                  placeholder="Crew members"
                  style={{ fontSize: '11px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="text"
                  value={item.scenes}
                  onChange={(e) => updateScheduleItem(item.id, { scenes: e.target.value })}
                  className="form-input"
                  placeholder="Scene numbers"
                  style={{ fontSize: '11px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <select
                  value={item.status}
                  onChange={(e) => updateScheduleItem(item.id, { status: e.target.value })}
                  className="form-select"
                  style={{ 
                    fontSize: '10px', 
                    padding: '4px',
                    color: getStatusColor(item.status),
                    fontWeight: '600'
                  }}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div style={{ padding: '12px 8px', textAlign: 'center' }}>
                <button
                  onClick={() => deleteScheduleItem(item.id)}
                  className="btn btn-ghost btn-sm"
                  style={{ color: '#dc3545', padding: '2px 6px' }}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Schedule Statistics */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
        gap: '16px',
        marginTop: '24px'
      }}>
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '16px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '1px solid var(--border-primary)'
        }}>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#007bff' }}>
            {scheduleItems.length}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Total Items
          </div>
        </div>
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '16px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '1px solid var(--border-primary)'
        }}>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#28a745' }}>
            {scheduleItems.filter(item => item.status === 'completed').length}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Completed
          </div>
        </div>
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '16px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '1px solid var(--border-primary)'
        }}>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ffc107' }}>
            {scheduleItems.filter(item => item.status === 'in-progress').length}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            In Progress
          </div>
        </div>
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '16px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '1px solid var(--border-primary)'
        }}>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#007bff' }}>
            {scheduleItems.filter(item => item.status === 'scheduled').length}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Scheduled
          </div>
        </div>
      </div>

      {/* Add Schedule Item Modal */}
      {showAddModal && (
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
            <h3 style={{ marginBottom: '20px' }}>Add Schedule Item</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newItem.date}
                  onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Time</label>
                <input
                  type="time"
                  className="form-input"
                  value={newItem.time}
                  onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                value={newItem.location}
                onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                placeholder="Shooting location"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Cast Members</label>
              <input
                type="text"
                className="form-input"
                value={newItem.cast}
                onChange={(e) => setNewItem({ ...newItem, cast: e.target.value })}
                placeholder="Actor names (comma separated)"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Crew Members</label>
              <input
                type="text"
                className="form-input"
                value={newItem.crew}
                onChange={(e) => setNewItem({ ...newItem, crew: e.target.value })}
                placeholder="Crew roles (comma separated)"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Scenes</label>
              <input
                type="text"
                className="form-input"
                value={newItem.scenes}
                onChange={(e) => setNewItem({ ...newItem, scenes: e.target.value })}
                placeholder="Scene numbers (e.g., 1, 3, 5-7)"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                className="form-input form-textarea"
                value={newItem.notes}
                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                placeholder="Additional notes or requirements"
                rows="3"
              />
            </div>
            
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={addScheduleItem}
                disabled={!newItem.date || !newItem.location}
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulePanel;