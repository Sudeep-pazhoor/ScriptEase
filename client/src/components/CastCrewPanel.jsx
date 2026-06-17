import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const CastCrewPanel = ({ project, onUpdateProject }) => {
  const [activeTab, setActiveTab] = useState('cast');
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState('cast'); // 'cast' | 'crew'
  const [formData, setFormData] = useState({});
  const [editingItem, setEditingItem] = useState(null);
  const autoSaveRef = useRef(null);

  const cast = project?.castMembers || [];
  const crew = project?.crewMembers || [];

  // ── Auto-save whenever project data changes ──────────────
  useEffect(() => {
    if (!project?._id) return;
    setSaveStatus('saving');
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(async () => {
      try {
        await axios.put(`http://localhost:5000/api/projects/${project._id}`, project);
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    }, 1500);
    return () => { if (autoSaveRef.current) clearTimeout(autoSaveRef.current); };
  }, [project]);

  const openAddModal = (type) => {
    setAddType(type);
    setFormData({});
    setEditingItem(null);
    setShowAddModal(true);
  };

  const openEditModal = (type, item) => {
    setAddType(type);
    setFormData({ ...item });
    setEditingItem(item);
    setShowAddModal(true);
  };

  const handleDelete = (type, id) => {
    if (!window.confirm('Delete this member?')) return;
    const key = type === 'cast' ? 'castMembers' : 'crewMembers';
    onUpdateProject({
      ...project,
      [key]: (project[key] || []).filter(m => m.id !== id),
    });
  };

  const handleSave = () => {
    if (addType === 'cast') {
      if (!formData.actorName?.trim()) { alert('Actor name is required'); return; }
      if (editingItem) {
        onUpdateProject({
          ...project,
          castMembers: cast.map(m => m.id === editingItem.id ? { ...m, ...formData } : m),
        });
      } else {
        onUpdateProject({
          ...project,
          castMembers: [...cast, { id: Date.now(), ...formData }],
        });
      }
    } else {
      if (!formData.name?.trim()) { alert('Name is required'); return; }
      if (editingItem) {
        onUpdateProject({
          ...project,
          crewMembers: crew.map(m => m.id === editingItem.id ? { ...m, ...formData } : m),
        });
      } else {
        onUpdateProject({
          ...project,
          crewMembers: [...crew, { id: Date.now(), ...formData }],
        });
      }
    }
    setShowAddModal(false);
    setFormData({});
    setEditingItem(null);
  };

  const saveColors = { saving: '#f5c842', saved: '#4ade80', error: '#e63946' };
  const saveLabels = { saving: 'Saving…', saved: 'Saved', error: 'Save failed' };

  return (
    <div style={S.root}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <h2 style={S.title}>Cast &amp; Crew</h2>
          <div style={S.saveDot}>
            <div style={{ ...S.dot, background: saveColors[saveStatus] }}></div>
            <span style={{ color: saveColors[saveStatus], fontSize: 11, fontWeight: 500 }}>{saveLabels[saveStatus]}</span>
          </div>
        </div>
        <div style={S.headerRight}>
          <button style={S.addBtn} onClick={() => openAddModal('cast')}>+ Cast Member</button>
          <button style={{ ...S.addBtn, background: '#1f2430' }} onClick={() => openAddModal('crew')}>+ Crew Member</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={S.tabs}>
        <button style={{ ...S.tab, ...(activeTab === 'cast' ? S.tabActive : {}) }} onClick={() => setActiveTab('cast')}>
          Cast <span style={S.count}>{cast.length}</span>
        </button>
        <button style={{ ...S.tab, ...(activeTab === 'crew' ? S.tabActive : {}) }} onClick={() => setActiveTab('crew')}>
          Crew <span style={S.count}>{crew.length}</span>
        </button>
      </div>

      {/* Cast tab */}
      {activeTab === 'cast' && (
        <div style={S.grid}>
          {cast.length === 0 ? (
            <EmptyState label="cast members" onAdd={() => openAddModal('cast')} />
          ) : cast.map((member) => (
            <MemberCard
              key={member.id}
              type="cast"
              primary={member.actorName || member.name || '—'}
              secondary={member.characterName ? `as ${member.characterName}` : ''}
              meta={[
                member.age && `Age ${member.age}`,
                member.contactInfo,
                member.scheduleStart && `${member.scheduleStart} → ${member.scheduleEnd || '?'}`,
              ].filter(Boolean)}
              notes={member.notes}
              onEdit={() => openEditModal('cast', member)}
              onDelete={() => handleDelete('cast', member.id)}
            />
          ))}
        </div>
      )}

      {/* Crew tab */}
      {activeTab === 'crew' && (
        <div style={S.grid}>
          {crew.length === 0 ? (
            <EmptyState label="crew members" onAdd={() => openAddModal('crew')} />
          ) : crew.map((member) => (
            <MemberCard
              key={member.id}
              type="crew"
              primary={member.name || '—'}
              secondary={member.role || ''}
              meta={[
                member.department && `Dept: ${member.department}`,
                member.email,
                member.phone,
              ].filter(Boolean)}
              notes={member.notes}
              onEdit={() => openEditModal('crew', member)}
              onDelete={() => handleDelete('crew', member.id)}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div style={S.overlay}>
          <div style={S.modal}>
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>{editingItem ? 'Edit' : 'Add'} {addType === 'cast' ? 'Cast Member' : 'Crew Member'}</h3>
              <button style={S.closeBtn} onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            <div style={S.modalBody}>
              {addType === 'cast' ? (
                <>
                  <Field label="Actor Name *" value={formData.actorName || ''} onChange={v => setFormData(f => ({ ...f, actorName: v }))} placeholder="e.g. John Doe" />
                  <Field label="Character Name" value={formData.characterName || ''} onChange={v => setFormData(f => ({ ...f, characterName: v }))} placeholder="e.g. Detective Morgan" />
                  <Row>
                    <Field label="Age" value={formData.age || ''} onChange={v => setFormData(f => ({ ...f, age: v }))} placeholder="e.g. 35" />
                    <Field label="Contact Info" value={formData.contactInfo || ''} onChange={v => setFormData(f => ({ ...f, contactInfo: v }))} placeholder="Phone / Email" />
                  </Row>
                  <Row>
                    <Field label="Schedule Start" type="date" value={formData.scheduleStart || ''} onChange={v => setFormData(f => ({ ...f, scheduleStart: v }))} />
                    <Field label="Schedule End" type="date" value={formData.scheduleEnd || ''} onChange={v => setFormData(f => ({ ...f, scheduleEnd: v }))} />
                  </Row>
                  <Field label="Notes" value={formData.notes || ''} onChange={v => setFormData(f => ({ ...f, notes: v }))} placeholder="Additional notes…" textarea />
                </>
              ) : (
                <>
                  <Field label="Name *" value={formData.name || ''} onChange={v => setFormData(f => ({ ...f, name: v }))} placeholder="e.g. Sarah Chen" />
                  <Row>
                    <Field label="Role / Title" value={formData.role || ''} onChange={v => setFormData(f => ({ ...f, role: v }))} placeholder="e.g. Director of Photography" />
                    <Field label="Department" value={formData.department || ''} onChange={v => setFormData(f => ({ ...f, department: v }))} placeholder="e.g. Camera" />
                  </Row>
                  <Row>
                    <Field label="Email" type="email" value={formData.email || ''} onChange={v => setFormData(f => ({ ...f, email: v }))} placeholder="email@studio.com" />
                    <Field label="Phone" value={formData.phone || ''} onChange={v => setFormData(f => ({ ...f, phone: v }))} placeholder="+1 234 567 8900" />
                  </Row>
                  <Row>
                    <Field label="Schedule Start" type="date" value={formData.scheduleStart || ''} onChange={v => setFormData(f => ({ ...f, scheduleStart: v }))} />
                    <Field label="Schedule End" type="date" value={formData.scheduleEnd || ''} onChange={v => setFormData(f => ({ ...f, scheduleEnd: v }))} />
                  </Row>
                  <Field label="Notes" value={formData.notes || ''} onChange={v => setFormData(f => ({ ...f, notes: v }))} placeholder="Additional notes…" textarea />
                </>
              )}
            </div>

            <div style={S.modalFooter}>
              <button style={S.cancelBtn} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button style={S.saveBtn} onClick={handleSave}>{editingItem ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Sub-components ── */
function MemberCard({ type, primary, secondary, meta, notes, onEdit, onDelete }) {
  const initials = primary.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const avatarColor = type === 'cast' ? '#d4a017' : '#00c2c7';

  return (
    <div style={S.card}>
      <div style={S.cardTop}>
        <div style={{ ...S.avatar, background: avatarColor + '22', color: avatarColor, border: `1px solid ${avatarColor}44` }}>
          {initials || (type === 'cast' ? 'C' : 'W')}
        </div>
        <div style={S.cardInfo}>
          <div style={S.cardName}>{primary}</div>
          {secondary && <div style={S.cardRole}>{secondary}</div>}
        </div>
        <div style={S.cardActions}>
          <button style={S.editBtn} onClick={onEdit}>Edit</button>
          <button style={S.deleteBtn} onClick={onDelete}>✕</button>
        </div>
      </div>
      {meta.length > 0 && (
        <div style={S.metaRow}>
          {meta.map((m, i) => <span key={i} style={S.metaTag}>{m}</span>)}
        </div>
      )}
      {notes && <div style={S.cardNotes}>{notes}</div>}
    </div>
  );
}

function EmptyState({ label, onAdd }) {
  return (
    <div style={S.empty}>
      <div style={S.emptyIcon}>👥</div>
      <p style={S.emptyText}>No {label} yet</p>
      <button style={S.addBtn} onClick={onAdd}>+ Add {label.replace(' members', ' member')}</button>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', textarea }) {
  const shared = {
    width: '100%', padding: '9px 12px',
    background: '#161a21', border: '1px solid #252b37',
    borderRadius: 6, color: '#f0f2f8', fontSize: 13,
    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
      <label style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, color: '#555e72' }}>{label}</label>
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} style={{ ...shared, resize: 'vertical' }} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={shared} />
      }
    </div>
  );
}

function Row({ children }) {
  return <div style={{ display: 'flex', gap: 12 }}>{children}</div>;
}

/* ── Styles ── */
const S = {
  root: { padding: 28, height: '100%', overflowY: 'auto', background: '#0c0e14', color: '#f0f2f8' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  title: { fontSize: 20, fontWeight: 800, color: '#f0f2f8', margin: 0 },
  saveDot: { display: 'flex', alignItems: 'center', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: '50%' },
  headerRight: { display: 'flex', gap: 8 },
  addBtn: { padding: '8px 14px', background: '#d4a017', color: '#000', border: 'none', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer' },
  tabs: { display: 'flex', borderBottom: '1px solid #1f2430', marginBottom: 24, gap: 0 },
  tab: { padding: '10px 20px', background: 'none', border: 'none', borderBottom: '2px solid transparent', color: '#555e72', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 7 },
  tabActive: { color: '#f5c842', borderBottomColor: '#f5c842' },
  count: { fontSize: 11, padding: '1px 6px', background: '#1f2430', borderRadius: 10 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  card: { background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 10, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 },
  cardTop: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0 },
  cardInfo: { flex: 1, minWidth: 0 },
  cardName: { fontSize: 15, fontWeight: 700, color: '#f0f2f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  cardRole: { fontSize: 12, color: '#8a93a8', marginTop: 3 },
  cardActions: { display: 'flex', gap: 4, flexShrink: 0 },
  editBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #2d3444', borderRadius: 5, color: '#8a93a8', fontSize: 11, cursor: 'pointer' },
  deleteBtn: { padding: '4px 7px', background: 'rgba(230,57,70,0.1)', border: 'none', borderRadius: 5, color: '#e63946', fontSize: 12, cursor: 'pointer' },
  metaRow: { display: 'flex', flexWrap: 'wrap', gap: 5 },
  metaTag: { fontSize: 11, padding: '2px 7px', background: '#252b3a', borderRadius: 4, color: '#8a93a8' },
  cardNotes: { fontSize: 12, color: '#555e72', fontStyle: 'italic', borderTop: '1px solid #1f2430', paddingTop: 8 },
  empty: { gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 },
  emptyIcon: { fontSize: 40, opacity: 0.3 },
  emptyText: { color: '#555e72', fontSize: 14 },
  // Modal
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { background: '#111318', border: '1px solid #252b37', borderRadius: 12, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 80px rgba(0,0,0,0.8)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #1f2430' },
  modalTitle: { fontSize: 16, fontWeight: 700, color: '#f0f2f8', margin: 0 },
  closeBtn: { background: 'none', border: 'none', color: '#555e72', fontSize: 16, cursor: 'pointer' },
  modalBody: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 24px', borderTop: '1px solid #1f2430' },
  cancelBtn: { padding: '9px 16px', background: 'transparent', border: '1px solid #252b37', borderRadius: 7, color: '#8a93a8', fontSize: 13, cursor: 'pointer' },
  saveBtn: { padding: '9px 20px', background: '#d4a017', border: 'none', borderRadius: 7, color: '#000', fontSize: 13, fontWeight: 700, cursor: 'pointer' },
};

export default CastCrewPanel;
