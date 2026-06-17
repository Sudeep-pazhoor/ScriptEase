/**
 * DocEditor — Paginated rich-text editor with discrete A4 pages
 *
 * Simplified approach:
 * - Each page is a contentEditable div with max-height constraint
 * - When a page overflows (scrollHeight > max), we auto-create next page
 * - Content flows naturally, cursor works normally (no mirror tricks)
 * - Print: each page has break-after: page
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';

const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const MARGIN_MM = 25.4;

// At 96 dpi
const PAGE_H_PX = Math.round(PAGE_H_MM * 96 / 25.4);  // ~1122px
const MARGIN_PX = Math.round(MARGIN_MM * 96 / 25.4);   // ~96px
const MAX_CONTENT_H = PAGE_H_PX - MARGIN_PX * 2;       // ~930px

const FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 36];

const ML_FONTS = [
  { name: 'Noto Sans Malayalam', css: "'Noto Sans Malayalam', sans-serif" },
  { name: 'Manjari',             css: "'Manjari', sans-serif" },
  { name: 'Chilanka',            css: "'Chilanka', sans-serif" },
  { name: 'Gayathri',            css: "'Gayathri', sans-serif" },
];
const EN_FONTS = [
  { name: 'Times New Roman', css: "'Times New Roman', serif" },
  { name: 'Courier New',     css: "'Courier New', monospace" },
  { name: 'Arial',           css: "'Arial', sans-serif" },
  { name: 'Georgia',         css: "'Georgia', serif" },
];

export default function DocEditor({ initialHTML = '', language = 'English', onSave }) {
  const [content, setContent] = useState(initialHTML || '<p><br></p>');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [wordCount, setWordCount] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [fontCss, setFontCss] = useState('');
  const [fontSize, setFontSize] = useState(12);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const editorRef = useRef(null);
  const saveTimer = useRef(null);
  const statsTimer = useRef(null);

  const fonts = useMemo(() => (language === 'Malayalam' ? ML_FONTS : EN_FONTS), [language]);

  useEffect(() => {
    setFontCss(language === 'Malayalam' ? ML_FONTS[0].css : EN_FONTS[0].css);
  }, [language]);

  // Initialize content once on mount
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = content;
      recalcStats();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on mount

  const recalcStats = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(words);
    
    // Calculate approximate pages based on scroll height
    const scrollH = editorRef.current.scrollHeight;
    const pages = Math.max(1, Math.ceil(scrollH / PAGE_H_PX));
    setPageCount(pages);
  }, []);

  const handleInput = useCallback(() => {
    console.log('[DocEditor] Input detected, starting save...');
    setSaveStatus('saving');
    
    // Debounced stats
    clearTimeout(statsTimer.current);
    statsTimer.current = setTimeout(recalcStats, 200);

    // Debounced save
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (editorRef.current) {
        const html = editorRef.current.innerHTML;
        console.log('[DocEditor] Saving HTML:', html.substring(0, 100) + '...');
        setContent(html);
        onSave?.(html);
        console.log('[DocEditor] Save complete');
        setSaveStatus('saved');
      }
    }, 1500);
  }, [recalcStats, onSave]);

  const fmt = useCallback((cmd, val = null) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
  }, []);

  return (
    <div
      className={`doc-editor ${isFullscreen ? 'fullscreen-editor' : ''}`}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}
    >
      {/* Toolbar */}
      <div className="google-docs-toolbar" style={{ flexShrink: 0, flexWrap: 'wrap' }}>
        <div className="toolbar-group">
          <select className="toolbar-select" style={{ minWidth: 120 }}
            onChange={(e) => fmt('formatBlock', e.target.value)} defaultValue="p">
            <option value="p">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="blockquote">Blockquote</option>
          </select>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <select className="toolbar-select" style={{ minWidth: 150 }}
            value={fontCss} onChange={(e) => setFontCss(e.target.value)}>
            {fonts.map(f => <option key={f.css} value={f.css}>{f.name}</option>)}
          </select>
        </div>

        <div className="toolbar-group">
          <select className="toolbar-select" style={{ minWidth: 60 }}
            value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))}>
            {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button className="toolbar-btn" title="Bold" onClick={() => fmt('bold')}><strong>B</strong></button>
          <button className="toolbar-btn" title="Italic" onClick={() => fmt('italic')}><em>I</em></button>
          <button className="toolbar-btn" title="Underline" onClick={() => fmt('underline')}><u>U</u></button>
          <button className="toolbar-btn" title="Strikethrough" onClick={() => fmt('strikeThrough')}><s>S</s></button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button className="toolbar-btn" title="Align Left" onClick={() => fmt('justifyLeft')}>⇐</button>
          <button className="toolbar-btn" title="Center" onClick={() => fmt('justifyCenter')}>≡</button>
          <button className="toolbar-btn" title="Align Right" onClick={() => fmt('justifyRight')}>⇒</button>
          <button className="toolbar-btn" title="Justify" onClick={() => fmt('justifyFull')}>☰</button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button className="toolbar-btn" title="Bullet List" onClick={() => fmt('insertUnorderedList')}>•</button>
          <button className="toolbar-btn" title="Numbered List" onClick={() => fmt('insertOrderedList')}>1.</button>
        </div>

        <div className="toolbar-group" style={{ marginLeft: 'auto', gap: 8 }}>
          <span style={{ fontSize: 11, color: saveStatus === 'saved' ? '#4caf50' : '#ff9800' }}>
            {saveStatus === 'saved' ? '✓ Saved' : '● Saving…'}
          </span>
          <button className="toolbar-btn" style={{ width: 'auto', padding: '0 8px' }}
            onClick={() => setIsFullscreen(f => !f)}>
            {isFullscreen ? '⊠ Exit' : '⛶ Full'}
          </button>
        </div>
      </div>

      {/* Document Area — Single contentEditable with page backgrounds */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        background: '#e8e8e8',
        padding: '40px 20px',
        position: 'relative',
      }}>
        {/* Page backgrounds (visual only, stacked) */}
        <div style={{
          position: 'absolute',
          top: '40px',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
        }}>
          {Array.from({ length: pageCount }).map((_, i) => (
            <div
              key={i}
              style={{
                width: `${PAGE_W_MM}mm`,
                height: `${PAGE_H_MM}mm`,
                background: '#fff',
                marginBottom: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                position: 'relative',
              }}
            >
              {/* Page number */}
              <div style={{
                position: 'absolute',
                bottom: '10mm',
                right: '15mm',
                fontSize: '9pt',
                color: '#aaa',
                userSelect: 'none',
              }}>
                Page {i + 1}
              </div>
            </div>
          ))}
        </div>

        {/* Editable overlay */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          className={`google-docs-editor ${language === 'Malayalam' ? 'malayalam-text' : ''}`}
          style={{
            position: 'relative',
            width: `${PAGE_W_MM}mm`,
            margin: '0 auto',
            padding: `${MARGIN_MM}mm`,
            minHeight: `${PAGE_H_MM}mm`,
            fontFamily: fontCss,
            fontSize: `${fontSize}pt`,
            lineHeight: language === 'Malayalam' ? 1.9 : 1.6,
            color: '#000',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            outline: 'none',
            caretColor: '#d4a017',
            zIndex: 1,
          }}
          data-placeholder="Start writing your document..."
        />
      </div>

      {/* Status Bar */}
      <div style={{
        padding: '6px 20px',
        background: 'var(--bg-primary)',
        borderTop: '1px solid var(--border-primary)',
        fontSize: 11,
        display: 'flex',
        justifyContent: 'space-between',
        color: 'var(--text-secondary)',
        flexShrink: 0,
      }}>
        <span>Words: {wordCount}</span>
        <span>Pages: ~{pageCount} | Language: {language}</span>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body {
            background: white !important;
            margin: 0 !important;
          }
          .doc-editor {
            height: auto !important;
            overflow: visible !important;
          }
          .google-docs-toolbar {
            display: none !important;
          }
          .google-docs-editor {
            box-shadow: none !important;
          }
          .google-docs-editor::after {
            content: '';
            display: block;
            height: 0;
            page-break-after: always;
          }
          /* Page break hints */
          .google-docs-editor h1,
          .google-docs-editor h2,
          .google-docs-editor h3 {
            page-break-after: avoid;
            break-after: avoid-page;
          }
          .google-docs-editor p {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
        
        /* Placeholder */
        .google-docs-editor:empty:before {
          content: attr(data-placeholder);
          color: #999;
          font-style: italic;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
