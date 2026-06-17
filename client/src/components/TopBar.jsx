import { useState } from 'react';
import axios from 'axios';

const TopBar = ({ project, autoSaveStatus, onExport, onSave }) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [shareAccess, setShareAccess] = useState('viewer');

  const saveColors = { saving: '#f5c842', saved: '#4ade80', error: '#e63946' };
  const saveLabels = { saving: 'Saving…', saved: 'Saved', error: 'Save Failed' };

  const generateClientSidePDF = () => {
    const printWindow = window.open('', '_blank');
    const pages = document.querySelectorAll('.document-page');
    let html = `<!DOCTYPE html><html><head><title>${project.title}</title>
    <style>@page{size:A4;margin:1in}body{font-family:'Times New Roman',serif;font-size:12pt;line-height:1.5;color:#000;margin:0;padding:0}
    .page{page-break-after:always;min-height:9in}.page:last-child{page-break-after:avoid}</style>
    </head><body>`;
    pages.forEach((page, i) => {
      const content = page.querySelector('.page-content, .page-content-overflow, [contenteditable]');
      html += `<div class="page">${content ? content.innerHTML : ''}<div style="position:fixed;bottom:0.5in;right:1in;font-size:12pt;color:#666">${i + 1}</div></div>`;
    });
    html += '</body></html>';
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
  };

  const handleExport = async (format) => {
    try {
      if (format === 'pdf') { generateClientSidePDF(); setShowExportMenu(false); return; }
      const extMap = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain', fountain: 'text/plain' };
      const res = await axios.get(`http://localhost:5000/api/projects/${project._id}/export/${format}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: extMap[format] }));
      const a = document.createElement('a'); a.href = url; a.download = `${project.title}.${format}`; a.click();
      window.URL.revokeObjectURL(url);
      setShowExportMenu(false);
    } catch { alert(`Failed to export ${format.toUpperCase()}`); }
  };

  const handleShare = async () => {
    if (!shareEmail) { alert('Please enter an email address'); return; }
    try {
      await axios.post(`http://localhost:5000/api/projects/${project._id}/share`, { email: shareEmail, access: shareAccess });
      alert(`Shared with ${shareEmail}`);
      setShareEmail(''); setShowShareMenu(false);
    } catch { alert('Failed to share project'); }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/shared/${project._id}`)
      .then(() => alert('Link copied!'));
  };

  const statusColor = saveColors[autoSaveStatus] || '#555e72';
  const statusLabel = saveLabels[autoSaveStatus] || '';

  return (
    <div style={S.bar}>
      {/* Left: Project info */}
      <div style={S.left}>
        <div style={S.projectTitle}>{project.title}</div>
        <div style={S.versionTag}>v{project.version || '1.0'}</div>
        <div style={S.saveDot}>
          <div style={{ ...S.dot, background: statusColor, boxShadow: autoSaveStatus === 'saving' ? `0 0 6px ${statusColor}` : 'none' }}></div>
          <span style={{ ...S.saveLabel, color: statusColor }}>{statusLabel}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div style={S.actions}>
        {/* Share */}
        <div style={{ position: 'relative' }}>
          <button style={S.ghostBtn} onClick={() => setShowShareMenu(!showShareMenu)}>
            <ShareIcon /> Share
          </button>
          {showShareMenu && (
            <div style={S.dropdown}>
              <div style={S.dropdownTitle}>Share Project</div>
              <input
                type="email"
                placeholder="colleague@studio.com"
                value={shareEmail}
                onChange={e => setShareEmail(e.target.value)}
                style={S.dropInput}
              />
              <select value={shareAccess} onChange={e => setShareAccess(e.target.value)} style={S.dropSelect}>
                <option value="viewer">Viewer — Read Only</option>
                <option value="editor">Editor — Can Edit</option>
              </select>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={handleShare} style={S.dropPrimary}>Share</button>
                <button onClick={() => setShowShareMenu(false)} style={S.dropSecondary}>Cancel</button>
              </div>
              <button onClick={copyLink} style={S.copyLinkBtn}><LinkIcon /> Copy Share Link</button>
            </div>
          )}
        </div>

        {/* Export */}
        <div style={{ position: 'relative' }}>
          <button style={S.secondaryBtn} onClick={() => setShowExportMenu(!showExportMenu)}>
            <ExportIcon /> Export
          </button>
          {showExportMenu && (
            <div style={{ ...S.dropdown, minWidth: 160 }}>
              {[
                { fmt: 'pdf', label: 'PDF', icon: '📄' },
                { fmt: 'docx', label: 'Word (DOCX)', icon: '📝' },
                { fmt: 'txt', label: 'Plain Text', icon: '📋' },
                { fmt: 'fountain', label: 'Fountain', icon: '⛲' },
              ].map(({ fmt, label, icon }) => (
                <button key={fmt} onClick={() => handleExport(fmt)} style={S.exportItem}>
                  <span>{icon}</span> {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button onClick={onSave} style={S.saveBtn}><SaveIcon /> Save</button>
      </div>
    </div>
  );
};

/* ── Icons ── */
function ShareIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>; }
function ExportIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>; }
function SaveIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>; }
function LinkIcon() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>; }

const S = {
  bar: {
    height: 52, background: '#08090c', borderBottom: '1px solid #161a21',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 20px', flexShrink: 0, zIndex: 5,
  },
  left: { display: 'flex', alignItems: 'center', gap: 10 },
  projectTitle: { fontSize: 14, fontWeight: 700, color: '#f0f2f8', letterSpacing: '-0.2px' },
  versionTag: {
    fontSize: 10, padding: '2px 6px', background: '#161a21',
    border: '1px solid #252b37', borderRadius: 4, color: '#555e72',
  },
  saveDot: { display: 'flex', alignItems: 'center', gap: 5, marginLeft: 8 },
  dot: { width: 6, height: 6, borderRadius: '50%', transition: 'all 0.3s' },
  saveLabel: { fontSize: 11, fontWeight: 500, transition: 'color 0.3s' },
  actions: { display: 'flex', alignItems: 'center', gap: 6 },
  ghostBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '6px 12px', background: 'transparent',
    border: '1px solid #252b37', borderRadius: 6,
    color: '#8a93a8', fontSize: 12, fontWeight: 600,
    cursor: 'pointer', transition: 'all 0.15s',
  },
  secondaryBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '6px 12px', background: '#111318',
    border: '1px solid #252b37', borderRadius: 6,
    color: '#8a93a8', fontSize: 12, fontWeight: 600,
    cursor: 'pointer', transition: 'all 0.15s',
  },
  saveBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '6px 14px', background: '#d4a017',
    border: 'none', borderRadius: 6,
    color: '#000', fontSize: 12, fontWeight: 700,
    cursor: 'pointer', transition: 'all 0.15s',
  },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 6px)', right: 0,
    background: '#111318', border: '1px solid #252b37', borderRadius: 10,
    boxShadow: '0 16px 48px rgba(0,0,0,0.7)',
    zIndex: 100, minWidth: 240, padding: 16,
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  dropdownTitle: { fontSize: 13, fontWeight: 700, color: '#f0f2f8', marginBottom: 2 },
  dropInput: {
    padding: '8px 10px', background: '#161a21', border: '1px solid #252b37',
    borderRadius: 6, color: '#f0f2f8', fontSize: 12, outline: 'none', fontFamily: 'inherit',
  },
  dropSelect: {
    padding: '8px 10px', background: '#161a21', border: '1px solid #252b37',
    borderRadius: 6, color: '#8a93a8', fontSize: 12, outline: 'none', cursor: 'pointer', fontFamily: 'inherit',
  },
  dropPrimary: {
    flex: 1, padding: '8px', background: '#d4a017', border: 'none',
    borderRadius: 6, color: '#000', fontSize: 12, fontWeight: 700, cursor: 'pointer',
  },
  dropSecondary: {
    padding: '8px 12px', background: 'transparent', border: '1px solid #252b37',
    borderRadius: 6, color: '#8a93a8', fontSize: 12, cursor: 'pointer',
  },
  copyLinkBtn: {
    display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center',
    padding: '7px', background: 'transparent', border: '1px solid #252b37',
    borderRadius: 6, color: '#555e72', fontSize: 11, cursor: 'pointer',
    borderTop: '1px solid #1f2430', marginTop: 4,
  },
  exportItem: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 10px', background: 'transparent', border: 'none',
    color: '#8a93a8', fontSize: 13, cursor: 'pointer',
    borderRadius: 6, transition: 'all 0.15s', textAlign: 'left', width: '100%',
  },
};

export default TopBar;
