import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const CATEGORIES = [
  { id: 'cast',      label: 'Cast',            color: '#f5c842' },
  { id: 'crew',      label: 'Crew',            color: '#00c2c7' },
  { id: 'equipment', label: 'Equipment',       color: '#a78bfa' },
  { id: 'location',  label: 'Location',        color: '#4ade80' },
  { id: 'props',     label: 'Props',           color: '#fb923c' },
  { id: 'costume',   label: 'Costume',         color: '#f472b6' },
  { id: 'makeup',    label: 'Makeup',          color: '#e879f9' },
  { id: 'transport', label: 'Transport',       color: '#38bdf8' },
  { id: 'food',      label: 'Food & Catering', color: '#86efac' },
  { id: 'post',      label: 'Post-Production', color: '#fbbf24' },
  { id: 'misc',      label: 'Miscellaneous',   color: '#94a3b8' },
];

const EMPTY_ITEM = {
  name: '', category: 'cast', date: '',
  isRental: false, amount: '', notes: ''
};

const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];

const BudgetPanel = ({ project, onUpdateProject }) => {
  const [budgetItems, setBudgetItems] = useState(project?.budget || []);
  const [saveStatus, setSaveStatus]   = useState('saved');
  const [showModal, setShowModal]     = useState(false);
  const [editItem, setEditItem]       = useState(null);   // null = add mode
  const [form, setForm]               = useState(EMPTY_ITEM);
  const autoSaveRef = useRef(null);

  /* ── Auto-save ──────────────────────────── */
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

  /* ── Helpers ────────────────────────────── */
  const pushUpdate = (items) => {
    setBudgetItems(items);
    onUpdateProject({ ...project, budget: items });
  };

  const openAdd = () => { setForm(EMPTY_ITEM); setEditItem(null); setShowModal(true); };
  const openEdit = (item) => { setForm({ ...item }); setEditItem(item.id); setShowModal(true); };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editItem !== null) {
      pushUpdate(budgetItems.map(i => i.id === editItem ? { ...i, ...form } : i));
    } else {
      pushUpdate([...budgetItems, { ...form, id: Date.now(), amount: parseFloat(form.amount) || 0 }]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this budget item?')) return;
    pushUpdate(budgetItems.filter(i => i.id !== id));
  };

  const total = budgetItems.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);

  /* ── Category totals for summary ────────── */
  const catTotals = CATEGORIES.map(c => ({
    ...c,
    total: budgetItems.filter(i => i.category === c.id).reduce((s, i) => s + (parseFloat(i.amount) || 0), 0),
  })).filter(c => c.total > 0);

  const saveColor = { saved: '#4ade80', saving: '#f5c842', error: '#e63946' }[saveStatus];

  return (
    <div style={S.root}>

      {/* ── Header ───────────────────────────── */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <h2 style={S.title}>Budget</h2>
          <div style={S.savePill}>
            <div style={{ ...S.saveDot, background: saveColor }}></div>
            <span style={{ color: saveColor, fontSize: 12, fontWeight: 600 }}>
              {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving…' : 'Error'}
            </span>
          </div>
        </div>
        <button style={S.addBtn} onClick={openAdd}>+ Add Item</button>
      </div>

      {/* ── Summary cards ────────────────────── */}
      <div style={S.summaryRow}>
        <div style={S.summaryCard}>
          <div style={S.summaryValue}>₹{total.toLocaleString()}</div>
          <div style={S.summaryLabel}>Total Budget</div>
        </div>
        <div style={S.summaryCard}>
          <div style={S.summaryValue}>{budgetItems.length}</div>
          <div style={S.summaryLabel}>Line Items</div>
        </div>
        <div style={S.summaryCard}>
          <div style={S.summaryValue}>{budgetItems.filter(i => i.isRental).length}</div>
          <div style={S.summaryLabel}>Rentals</div>
        </div>
        <div style={S.summaryCard}>
          <div style={S.summaryValue}>{catTotals.length}</div>
          <div style={S.summaryLabel}>Categories</div>
        </div>
      </div>

      {/* ── Category breakdown pills ─────────── */}
      {catTotals.length > 0 && (
        <div style={S.catBreakdown}>
          {catTotals.map(c => (
            <div key={c.id} style={{ ...S.catPill, borderColor: c.color + '55' }}>
              <div style={{ ...S.catDot, background: c.color }}></div>
              <span style={S.catName}>{c.label}</span>
              <span style={{ ...S.catAmt, color: c.color }}>₹{c.total.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Items list ───────────────────────── */}
      {budgetItems.length === 0 ? (
        <div style={S.empty}>
          <div style={S.emptyIcon}>💰</div>
          <p style={S.emptyTitle}>No budget items yet</p>
          <p style={S.emptyText}>Click "Add Item" to start tracking your production expenses.</p>
          <button style={S.addBtn} onClick={openAdd}>+ Add First Item</button>
        </div>
      ) : (
        <div style={S.list}>
          {/* Column headers */}
          <div style={S.listHeader}>
            <span style={{ flex: 3 }}>Item / Name</span>
            <span style={{ flex: 2 }}>Category</span>
            <span style={{ flex: 2 }}>Date</span>
            <span style={{ flex: 1.5 }}>Type</span>
            <span style={{ flex: 2 }}>Amount</span>
            <span style={{ flex: 3 }}>Notes</span>
            <span style={{ flex: 1.2, textAlign: 'right' }}>Actions</span>
          </div>

          {budgetItems.map((item, idx) => {
            const cat = getCat(item.category);
            return (
              <div key={item.id} style={{ ...S.row, background: idx % 2 === 0 ? '#13161e' : '#0f1117' }}>
                {/* Name */}
                <div style={{ flex: 3 }}>
                  <span style={S.rowName}>{item.name || '—'}</span>
                </div>
                {/* Category */}
                <div style={{ flex: 2 }}>
                  <span style={{ ...S.catBadge, color: cat.color, background: cat.color + '18', borderColor: cat.color + '44' }}>
                    {cat.label}
                  </span>
                </div>
                {/* Date */}
                <div style={{ flex: 2, color: '#8a93a8', fontSize: 13 }}>
                  {item.date || '—'}
                </div>
                {/* Type */}
                <div style={{ flex: 1.5 }}>
                  <span style={{ ...S.typeBadge, ...(item.isRental ? S.rentalBadge : S.purchaseBadge) }}>
                    {item.isRental ? 'Rental' : 'Purchase'}
                  </span>
                </div>
                {/* Amount */}
                <div style={{ flex: 2 }}>
                  <span style={S.amount}>₹{(parseFloat(item.amount) || 0).toLocaleString()}</span>
                </div>
                {/* Notes */}
                <div style={{ flex: 3, color: '#555e72', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.notes || '—'}
                </div>
                {/* Actions */}
                <div style={{ flex: 1.2, display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button style={S.editBtn} onClick={() => openEdit(item)}>Edit</button>
                  <button style={S.delBtn} onClick={() => handleDelete(item.id)}>✕</button>
                </div>
              </div>
            );
          })}

          {/* Total footer */}
          <div style={S.totalRow}>
            <span style={{ flex: 3, fontWeight: 700, color: '#f0f2f8' }}>TOTAL</span>
            <span style={{ flex: 2 }}></span>
            <span style={{ flex: 2 }}></span>
            <span style={{ flex: 1.5 }}></span>
            <span style={{ flex: 2, color: '#f5c842', fontWeight: 800, fontSize: 16 }}>₹{total.toLocaleString()}</span>
            <span style={{ flex: 3 }}></span>
            <span style={{ flex: 1.2 }}></span>
          </div>
        </div>
      )}

      {/* ── Add / Edit Modal ──────────────────── */}
      {showModal && (
        <div style={S.overlay}>
          <div style={S.modal}>
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>{editItem !== null ? 'Edit Budget Item' : 'Add Budget Item'}</h3>
              <button style={S.closeBtn} onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={S.modalBody}>
              {/* Name */}
              <div style={S.field}>
                <label style={S.fieldLabel}>Item / Name *</label>
                <input
                  style={S.input}
                  placeholder="e.g. Camera rental, Actor payment"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div style={S.row2}>
                {/* Category */}
                <div style={S.field}>
                  <label style={S.fieldLabel}>Category</label>
                  <select style={S.select} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                {/* Type */}
                <div style={S.field}>
                  <label style={S.fieldLabel}>Type</label>
                  <select style={S.select} value={form.isRental ? 'rental' : 'purchase'} onChange={e => setForm(f => ({ ...f, isRental: e.target.value === 'rental' }))}>
                    <option value="purchase">Purchase</option>
                    <option value="rental">Rental</option>
                  </select>
                </div>
              </div>

              <div style={S.row2}>
                {/* Amount */}
                <div style={S.field}>
                  <label style={S.fieldLabel}>Amount (₹)</label>
                  <input
                    style={S.input}
                    type="number"
                    placeholder="0"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  />
                </div>
                {/* Date */}
                <div style={S.field}>
                  <label style={S.fieldLabel}>Date</label>
                  <input
                    style={S.input}
                    type="date"
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  />
                </div>
              </div>

              {/* Notes */}
              <div style={S.field}>
                <label style={S.fieldLabel}>Notes</label>
                <textarea
                  style={{ ...S.input, minHeight: 80, resize: 'vertical' }}
                  placeholder="Any additional details…"
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                />
              </div>
            </div>

            <div style={S.modalFooter}>
              <button style={S.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
              <button style={{ ...S.saveBtn, opacity: form.name.trim() ? 1 : 0.5 }} onClick={handleSave} disabled={!form.name.trim()}>
                {editItem !== null ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Styles ─────────────────────────────────── */
const S = {
  root: { padding: 28, background: '#0c0e14', minHeight: '100%', color: '#f0f2f8', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  title: { fontSize: 22, fontWeight: 800, margin: 0, color: '#f0f2f8' },
  savePill: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: '#1a1f2e', borderRadius: 20, border: '1px solid #2d3444' },
  saveDot: { width: 7, height: 7, borderRadius: '50%' },
  addBtn: { padding: '10px 22px', background: '#d4a017', color: '#000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer' },

  // Summary
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 },
  summaryCard: { background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 10, padding: '18px 20px', textAlign: 'center' },
  summaryValue: { fontSize: 28, fontWeight: 800, color: '#f5c842', lineHeight: 1 },
  summaryLabel: { fontSize: 12, color: '#555e72', marginTop: 6, textTransform: 'uppercase', letterSpacing: 0.8 },

  // Category breakdown
  catBreakdown: { display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  catPill: { display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px', background: '#1a1f2e', border: '1px solid', borderRadius: 20 },
  catDot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  catName: { fontSize: 13, color: '#8a93a8', fontWeight: 500 },
  catAmt: { fontSize: 13, fontWeight: 700 },

  // List
  list: { background: '#1a1f2e', border: '1px solid #2d3444', borderRadius: 12, overflow: 'hidden' },
  listHeader: {
    display: 'flex', alignItems: 'center', padding: '12px 20px',
    background: '#d4a017', color: '#000',
    fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8,
    gap: 12,
  },
  row: {
    display: 'flex', alignItems: 'center', padding: '14px 20px',
    gap: 12, borderBottom: '1px solid #1f2430',
    transition: 'background 0.15s',
  },
  rowName: { fontSize: 14, fontWeight: 600, color: '#f0f2f8' },
  catBadge: { fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 4, border: '1px solid', textTransform: 'uppercase', letterSpacing: 0.5 },
  typeBadge: { fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  purchaseBadge: { background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)' },
  rentalBadge: { background: 'rgba(251,146,60,0.1)', color: '#fb923c', border: '1px solid rgba(251,146,60,0.3)' },
  amount: { fontSize: 15, fontWeight: 700, color: '#f5c842' },
  editBtn: { padding: '5px 12px', background: 'transparent', border: '1px solid #2d3444', borderRadius: 6, color: '#8a93a8', fontSize: 12, cursor: 'pointer' },
  delBtn: { padding: '5px 9px', background: 'rgba(230,57,70,0.1)', border: 'none', borderRadius: 6, color: '#e63946', fontSize: 13, cursor: 'pointer' },
  totalRow: {
    display: 'flex', alignItems: 'center', padding: '14px 20px',
    gap: 12, background: '#111318',
    fontSize: 13, letterSpacing: 0.3,
  },

  // Empty
  empty: { textAlign: 'center', padding: '70px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 },
  emptyIcon: { fontSize: 52, opacity: 0.25 },
  emptyTitle: { fontSize: 18, fontWeight: 700, color: '#f0f2f8', margin: 0 },
  emptyText: { fontSize: 14, color: '#555e72', margin: 0, maxWidth: 360 },

  // Modal
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { background: '#111318', border: '1px solid #252b37', borderRadius: 14, width: '100%', maxWidth: 520, boxShadow: '0 28px 80px rgba(0,0,0,0.85)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #1f2430' },
  modalTitle: { fontSize: 17, fontWeight: 700, color: '#f0f2f8', margin: 0 },
  closeBtn: { background: 'none', border: 'none', color: '#555e72', fontSize: 18, cursor: 'pointer', lineHeight: 1 },
  modalBody: { padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 16 },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  fieldLabel: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#555e72' },
  input: {
    padding: '11px 14px', background: '#1a1f2e', border: '1px solid #2d3444',
    borderRadius: 8, color: '#f0f2f8', fontSize: 14, outline: 'none',
    fontFamily: 'inherit', width: '100%', boxSizing: 'border-box',
    colorScheme: 'dark',
  },
  select: {
    padding: '11px 14px', background: '#1a1f2e', border: '1px solid #2d3444',
    borderRadius: 8, color: '#f0f2f8', fontSize: 14, outline: 'none',
    fontFamily: 'inherit', width: '100%', cursor: 'pointer',
    appearance: 'none',
    backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%238a93a8' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e\")",
    backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: 18,
    paddingRight: 40,
    colorScheme: 'dark',
  },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '16px 24px', borderTop: '1px solid #1f2430' },
  cancelBtn: { padding: '10px 18px', background: 'transparent', border: '1px solid #2d3444', borderRadius: 8, color: '#8a93a8', fontSize: 14, cursor: 'pointer', fontWeight: 600 },
  saveBtn: { padding: '10px 24px', background: '#d4a017', border: 'none', borderRadius: 8, color: '#000', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
};

export default BudgetPanel;
