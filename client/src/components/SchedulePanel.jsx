import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const STATUS_META = {
  scheduled:   { label: 'Scheduled',   color: '#38bdf8', bg: 'rgba(56,189,248,0.1)'  },
  'in-progress':{ label: 'In Progress', color: '#f5c842', bg: 'rgba(245,200,66,0.1)' },
  completed:   { label: 'Completed',   color: '#4ade80', bg: 'rgba(74,222,128,0.1)'  },
  cancelled:   { label: 'Cancelled',   color: '#e63946', bg: 'rgba(230,57,70,0.1)'   },
};

const EMPTY = { date: '', time: '', location: '', cast: '', crew: '', scenes: '', notes: '', status: 'scheduled' };

const SchedulePanel = ({ project, onUpdateProject }) => {
  const [items, setItems]           = useState(project?.schedule || []);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [showModal, setShowModal]   = useState(false);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState(EMPTY);
  const autoSaveRef                 = useRef(null);

  /* ── Auto-save ── */
  useEffect(() => {
    if (!project?._id) return;
    setSaveStatus('saving');
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(async () => {
      try {
        await axios.put(`http://localhost:5000/api/projects/${project._id}`, project);
        setSaveStatus('saved');
      } catch { setSaveStatus('error'); }
    }, 1500);
    return () => clearTimeout(autoSaveRef.current);
  }, [project]);

  const pushUpdate = (next) => { setItems(next); onUpdateProject({ ...project, schedule: next }); };
  const openAdd  = () => { setForm(EMPTY); setEditId(null); setShowModal(true); };
  const openEdit = (item) => { setForm({ ...item }); setEditId(item.id); setShowModal(true); };

  const handleSave = () => {
    if (!form.date || !form.location) return;
    if (editId !== null) {
      pushUpdate(items.map(i => i.id === editId ? { ...i, ...form } : i));
    } else {
      pushUpdate([...items, { ...form, id: Date.now() }]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this schedule item?')) return;
    pushUpdate(items.filter(i => i.id !== id));
  };

  const stats = {
    total: items.length,
    completed: items.filter(i => i.status === 'completed').length,
    inProgress: items.filter(i => i.status === 'in-progress').length,
    scheduled: items.filter(i => i.status === 'scheduled').length,
  };

  const saveColor = { saved: '#4ade80', saving: '#f5c842', error: '#e63946' }[saveStatus];

  return (
    <div style={S.root}>

      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <h2 style={S.title}>Production Schedule</h2>
          <div style={S.savePill}>
            <div style={{ ...S.saveDot, background: saveColor }}></div>
            <span style={{ color: saveColor, fontSize: 12, fontWeight: 600 }}>
              {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving…' : 'Error'}
            </span>
          </div>
        </div>
        <button style={S.addBtn} onClick={openAdd}>+ Add Shoot Day</button>
      </div>

      {/* Stats */}
      <div style={S.statsRow}>
        {[
          { label: 'Total Days',   value: stats.total,      color: '#38bdf8' },
          { label: 'Scheduled',    value: stats.scheduled,  color: '#8a93a8' },
          { label: 'In Progress',  value: stats.inProgress, color: '#f5c842' },
          { label: 'Completed',    value: stats.completed,  color: '#4ade80' },
        ].map(s => (
          <div key={s.label} style={S.statCard}>
            <div style={{ ...S.statVal, color: s.color }}>{s.value}</div>
            <div style={S.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* List */}
      {items.length === 0 ? (
        <div style={S.empty}>
          <div style={S.emptyIcon}>📅</div>
          <p style={S.emptyTitle}>No shoot days scheduled</p>
          <p style={S.emptyText}>Add your first shoot day to start planning your production timeline.</p>
          <button style={S.addBtn} onClick={openAdd}>+ Add Shoot Day</button>
        </div>
      ) : (
        <div style={S.list}>
          {/* Column header */}
          <div style={S.listHeader}>
            <span style={{ width: 110 }}>Date</span>
            <span style={{ width: 80 }}>Time</span>
            <span style={{ flex: 2 }}>Location</span>
            <span style={{ flex: 2 }}>Cast</span>
            <span style={{ flex: 1.5 }}>Scenes</span>
            <span style={{ width: 120 }}>Status</span>
            <span style={{ width: 100, textAlign: 'right' }}>Actions</span>
          </div>

          {items.map((item, idx) => {
            const st = STATUS_META[item.status] || STATUS_META.scheduled;
            return (
              <div key={item.id} style={{ ...S.row, background: idx % 2 === 0 ? '#13161e' : '#0f1117' }}>
                <div style={{ width: 110 }}>
                  <span style={S.dateText}>{item.date || '—'}</span>
                </div>
                <div style={{ width: 80, color: '#8a93a8', fontSize: 13 }}>{item.time || '—'}</div>
                <div style={{ flex: 2, fontWeight: 600, color: '#f0f2f8', fontSize: 14 }}>{item.location || '—'}</div>
                <div style={{ flex: 2, color: '#8a93a8', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.cast || '—'}</div>
                <div style={{ flex: 1.5, color: '#8a93a8', fontSize: 13 }}>{item.scenes || '—'}</div>
                <div style={{ width: 120 }}>
                  <span style={{ ...S.statusBadge, color: st.color, background: st.bg }}>
                    {st.label}
                  </span>
                </div>
                <div style={{ width: 100, display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button style={S.editBtn} onClick={() => openEdit(item)}>Edit</button>
                  <button style={S.delBtn} onClick={() => handleDelete(item.id)}>✕</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={S.overlay}>
          <div style={S.modal}>
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>{editId !== null ? 'Edit Shoot Day' : 'Add Shoot Day'}</h3>
              <button style={S.closeBtn} onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={S.modalBody}>
              <div style={S.row2}>
                <Field label="Date *" type="date" value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} />
                <Field label="Call Time" type="time" value={form.time} onChange={v => setForm(f => ({ ...f, time: v }))} />
              </div>
              <Field label="Location *" value={form.location} onChange={v => setForm(f => ({ ...f, location: v }))} placeholder="Shooting location" />
              <Field label="Cast Members" value={form.cast} onChange={v => setForm(f => ({ ...f, cast: v }))} placeholder="Actor names (comma separated)" />
              <Field label="Crew Members" value={form.crew} onChange={v => setForm(f => ({ ...f, crew: v }))} placeholder="Roles (comma separated)" />
              <div style={S.row2}>
                <Field label="Scenes" value={form.scenes} onChange={v => setForm(f => ({ ...f, scenes: v }))} placeholder="e.g. 1, 3, 5–7" />
                <div style={S.fieldWrap}>
                  <label style={S.fieldLabel}>Status</label>
                  <select style={S.select} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              <Field label="Notes" value={form.notes} onChange={v => setForm(f => ({ ...f, notes: v }))} placeholder="Equipment, requirements…" textarea />
            </div>
            <div style={S.modalFooter}>
              <button style={S.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
              <button
                style={{ ...S.saveBtn, opacity: form.date && form.location ? 1 : 0.5 }}
                onClick={handleSave}
                disabled={!form.date || !form.location}
              >
                {editId !== null ? 'Update' : 'Add Shoot Day'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Helper components ── */
function Field({ label, value, onChange, placeholder, type = 'text', textarea }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1 }}>
      <label style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#555e72' }}>{label}</label>
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3}
            style={{ padding: '11px 14px', background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 8, color: '#f0f2f8', fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'vertical', colorScheme: 'dark' }} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            style={{ padding: '11px 14px', background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 8, color: '#f0f2f8', fontSize: 14, outline: 'none', fontFamily: 'inherit', colorScheme: 'dark' }} />
      }
    </div>
  );
}

/* ── Styles ── */
const S = {
  root: { padding: 28, background: '#0c0e14', minHeight: '100%', color: '#f0f2f8', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  title: { fontSize: 22, fontWeight: 800, margin: 0, color: '#f0f2f8' },
  savePill: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: '#1a1f2e', borderRadius: 20, border: '1px solid #2d3444' },
  saveDot: { width: 7, height: 7, borderRadius: '50%' },
  addBtn: { padding: '10px 22px', background: '#d4a017', color: '#000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 },
  statCard: { background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 10, padding: '16px 18px', textAlign: 'center' },
  statVal: { fontSize: 26, fontWeight: 800, lineHeight: 1 },
  statLabel: { fontSize: 11, color: '#555e72', marginTop: 5, textTransform: 'uppercase', letterSpacing: 0.8 },
  list: { background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 12, overflow: 'hidden' },
  listHeader: { display: 'flex', alignItems: 'center', padding: '12px 20px', background: '#d4a017', color: '#000', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, gap: 14 },
  row: { display: 'flex', alignItems: 'center', padding: '14px 20px', gap: 14, borderBottom: '1px solid #1f2430' },
  dateText: { fontSize: 13, fontWeight: 600, color: '#38bdf8' },
  statusBadge: { fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  editBtn: { padding: '5px 12px', background: 'transparent', border: '1px solid #2d3444', borderRadius: 6, color: '#8a93a8', fontSize: 12, cursor: 'pointer' },
  delBtn: { padding: '5px 9px', background: 'rgba(230,57,70,0.1)', border: 'none', borderRadius: 6, color: '#e63946', fontSize: 13, cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '70px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 },
  emptyIcon: { fontSize: 52, opacity: 0.25 },
  emptyTitle: { fontSize: 18, fontWeight: 700, color: '#f0f2f8', margin: 0 },
  emptyText: { fontSize: 14, color: '#555e72', margin: 0, maxWidth: 360 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { background: '#111318', border: '1px solid #252b37', borderRadius: 14, width: '100%', maxWidth: 540, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 28px 80px rgba(0,0,0,0.85)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #1f2430' },
  modalTitle: { fontSize: 17, fontWeight: 700, color: '#f0f2f8', margin: 0 },
  closeBtn: { background: 'none', border: 'none', color: '#555e72', fontSize: 18, cursor: 'pointer' },
  modalBody: { padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 16 },
  row2: { display: 'flex', gap: 14 },
  fieldWrap: { display: 'flex', flexDirection: 'column', gap: 7, flex: 1 },
  fieldLabel: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#555e72' },
  select: { padding: '11px 14px', background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 8, color: '#f0f2f8', fontSize: 14, outline: 'none', fontFamily: 'inherit', cursor: 'pointer', appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%238a93a8' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e\")", backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: 18, paddingRight: 40, colorScheme: 'dark' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '16px 24px', borderTop: '1px solid #1f2430' },
  cancelBtn: { padding: '10px 18px', background: 'transparent', border: '1px solid #2d3444', borderRadius: 8, color: '#8a93a8', fontSize: 14, cursor: 'pointer', fontWeight: 600 },
  saveBtn: { padding: '10px 24px', background: '#d4a017', border: 'none', borderRadius: 8, color: '#000', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
};

export default SchedulePanel;
