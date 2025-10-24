import { useState, useRef, useEffect } from 'react';

const SynopsisEditor = ({ project, onUpdateProject, formatting }) => {
  const [content, setContent] = useState(project?.synopsis || '');
  const [selectedText, setSelectedText] = useState('');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [textAlign, setTextAlign] = useState('left');
  const [currentFontSize, setCurrentFontSize] = useState(formatting?.fontSize || 12);
  const [currentLineSpacing, setCurrentLineSpacing] = useState(formatting?.lineSpacing || 1.2);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const editorRef = useRef(null);

  useEffect(() => {
    setContent(project?.synopsis || '');
  }, [project?.synopsis]);

  useEffect(() => {
    setCurrentFontSize(formatting?.fontSize || 12);
    setCurrentLineSpacing(formatting?.lineSpacing || 1.2);
  }, [formatting]);

  const handleContentChange = (newContent) => {
    // Save current state to undo stack
    if (content !== newContent) {
      setUndoStack(prev => [...prev.slice(-19), content]);
      setRedoStack([]);
    }
    
    setContent(newContent);
    onUpdateProject({ ...project, synopsis: newContent });
  };

  const handleUndo = () => {
    if (undoStack.length > 0) {
      const previousContent = undoStack[undoStack.length - 1];
      setRedoStack(prev => [content, ...prev.slice(0, 19)]);
      setUndoStack(prev => prev.slice(0, -1));
      setContent(previousContent);
      onUpdateProject({ ...project, synopsis: previousContent });
      
      if (editorRef.current) {
        editorRef.current.textContent = previousContent;
      }
    }
  };

  const handleRedo = () => {
    if (redoStack.length > 0) {
      const nextContent = redoStack[0];
      setUndoStack(prev => [...prev, content]);
      setRedoStack(prev => prev.slice(1));
      setContent(nextContent);
      onUpdateProject({ ...project, synopsis: nextContent });
      
      if (editorRef.current) {
        editorRef.current.textContent = nextContent;
      }
    }
  };

  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleHighlight = () => {
    const selection = window.getSelection();
    if (selection.toString()) {
      formatText('hiliteColor', highlightColor);
    }
  };

  const handleAlignment = (align) => {
    setTextAlign(align);
    formatText('justifyLeft');
    if (align === 'center') formatText('justifyCenter');
    if (align === 'right') formatText('justifyRight');
  };

  const updateFormatting = (key, value) => {
    const newFormatting = { ...formatting, [key]: value };
    onUpdateProject({ 
      ...project, 
      formatting: newFormatting 
    });
  };

  const handleFontSizeChange = (size) => {
    setCurrentFontSize(size);
    updateFormatting('fontSize', size);
    if (editorRef.current) {
      editorRef.current.style.fontSize = `${size}px`;
    }
  };

  const handleLineSpacingChange = (spacing) => {
    setCurrentLineSpacing(spacing);
    updateFormatting('lineSpacing', spacing);
    if (editorRef.current) {
      editorRef.current.style.lineHeight = spacing;
    }
  };

  const insertSceneDivider = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const selection = window.getSelection();
    const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : document.createRange();
    
    const dividerText = '\n\n--- SCENE BREAK ---\n\n';
    const textNode = document.createTextNode(dividerText);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  return (
    <div className="synopsis-editor" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Enhanced Formatting Toolbar */}
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        marginBottom: '16px',
        padding: '12px',
        background: 'var(--bg-secondary)',
        borderRadius: '8px',
        fontSize: '12px',
        flexWrap: 'wrap',
        alignItems: 'center',
        boxShadow: '0 2px 4px var(--shadow-light)'
      }}>
        {/* Text Formatting */}
        <button 
          className="btn btn-ghost btn-sm"
          onClick={() => formatText('bold')}
          title="Bold (Ctrl+B)"
        >
          <strong>B</strong>
        </button>
        <button 
          className="btn btn-ghost btn-sm"
          onClick={() => formatText('italic')}
          title="Italic (Ctrl+I)"
        >
          <em>I</em>
        </button>
        <button 
          className="btn btn-ghost btn-sm"
          onClick={() => formatText('underline')}
          title="Underline (Ctrl+U)"
        >
          <u>U</u>
        </button>
        
        {/* Highlight */}
        <input
          type="color"
          value={highlightColor}
          onChange={(e) => setHighlightColor(e.target.value)}
          style={{ width: '30px', height: '24px', border: 'none', borderRadius: '4px' }}
          title="Highlight Color"
        />
        <button 
          className="btn btn-ghost btn-sm"
          onClick={handleHighlight}
          title="Highlight Selected Text"
        >
          🖍️
        </button>
        
        <div style={{ borderLeft: '1px solid var(--border-primary)', height: '24px', margin: '0 8px' }}></div>
        
        {/* Text Alignment */}
        <button 
          className={`btn btn-ghost btn-sm ${textAlign === 'left' ? 'active' : ''}`}
          onClick={() => handleAlignment('left')}
          title="Align Left"
        >
          ⬅️
        </button>
        <button 
          className={`btn btn-ghost btn-sm ${textAlign === 'center' ? 'active' : ''}`}
          onClick={() => handleAlignment('center')}
          title="Align Center"
        >
          ↔️
        </button>
        <button 
          className={`btn btn-ghost btn-sm ${textAlign === 'right' ? 'active' : ''}`}
          onClick={() => handleAlignment('right')}
          title="Align Right"
        >
          ➡️
        </button>
        
        <div style={{ borderLeft: '1px solid var(--border-primary)', height: '24px', margin: '0 8px' }}></div>
        
        {/* Font Settings */}
        <select 
          className="form-select"
          style={{ width: '120px', fontSize: '12px' }}
          value={formatting?.fontFamily || 'Arial'}
          onChange={(e) => updateFormatting('fontFamily', e.target.value)}
        >
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Courier New">Courier New</option>
          <option value="Helvetica">Helvetica</option>
          <option value="Georgia">Georgia</option>
        </select>
        
        {/* Font Size */}
        <select 
          className="form-select"
          style={{ width: '70px', fontSize: '12px' }}
          value={currentFontSize}
          onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
        >
          <option value="8">8pt</option>
          <option value="9">9pt</option>
          <option value="10">10pt</option>
          <option value="11">11pt</option>
          <option value="12">12pt</option>
          <option value="14">14pt</option>
          <option value="16">16pt</option>
          <option value="18">18pt</option>
          <option value="20">20pt</option>
        </select>
        
        {/* Line Spacing */}
        <select 
          className="form-select"
          style={{ width: '80px', fontSize: '12px' }}
          value={currentLineSpacing}
          onChange={(e) => handleLineSpacingChange(parseFloat(e.target.value))}
        >
          <option value="1.0">1.0x</option>
          <option value="1.15">1.15x</option>
          <option value="1.2">1.2x</option>
          <option value="1.5">1.5x</option>
          <option value="2.0">2.0x</option>
        </select>
        
        <div style={{ borderLeft: '1px solid var(--border-primary)', height: '24px', margin: '0 8px' }}></div>
        
        {/* Undo/Redo */}
        <button 
          className="btn btn-ghost btn-sm"
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          title="Undo (Ctrl+Z)"
        >
          ↶ Undo
        </button>
        <button 
          className="btn btn-ghost btn-sm"
          onClick={handleRedo}
          disabled={redoStack.length === 0}
          title="Redo (Ctrl+Y)"
        >
          ↷ Redo
        </button>
        
        <div style={{ borderLeft: '1px solid var(--border-primary)', height: '24px', margin: '0 8px' }}></div>
        
        {/* Scene Divider */}
        <button 
          className="btn btn-primary btn-sm"
          onClick={insertSceneDivider}
          title="Insert Scene Break"
        >
          ➖ Scene Break
        </button>
      </div>
      
      {/* Google Docs Style Editor Container */}
      <div style={{ 
        flex: 1, 
        background: '#f5f5f5', 
        padding: '20px', 
        borderRadius: '8px',
        overflow: 'auto',
        minHeight: '600px'
      }}>
        {/* Page Container */}
        <div style={{
          maxWidth: '8.5in',
          margin: '0 auto',
          background: 'var(--bg-primary)',
          minHeight: '11in',
          padding: '1in',
          boxShadow: '0 4px 20px var(--shadow-medium)',
          borderRadius: '8px',
          position: 'relative'
        }}>
          {/* Header */}
          <div style={{
            fontWeight: 'bold',
            fontSize: '18px',
            marginBottom: '20px',
            padding: '10px',
            background: 'var(--bg-secondary)',
            borderRadius: '4px',
            textAlign: 'center'
          }}>
            {project?.title} - Synopsis
          </div>
          
          {/* Editor Content */}
          <div 
            ref={editorRef}
            contentEditable
            className="synopsis-content"
            style={{
              minHeight: '500px',
              fontFamily: formatting?.fontFamily || 'Arial',
              fontSize: `${currentFontSize}px`,
              lineHeight: currentLineSpacing,
              whiteSpace: 'pre-wrap',
              outline: 'none',
              color: 'var(--text-primary)',
              wordWrap: 'break-word',
              overflowWrap: 'break-word'
            }}
            onInput={(e) => handleContentChange(e.target.textContent)}
            onMouseUp={() => {
              const selection = window.getSelection();
              setSelectedText(selection.toString());
            }}
            suppressContentEditableWarning={true}
          >
            {content || 'Write your synopsis here...\n\nThis is a scene-by-scene breakdown of your story. Use the "Scene Break" button to separate different scenes or acts.\n\nYou can format text, highlight important parts, and adjust the layout to match your writing style.'}
          </div>
        </div>
      </div>
      
      {/* Writing Tips */}
      <div style={{ 
        marginTop: '16px',
        padding: '12px',
        background: 'var(--bg-secondary)',
        borderRadius: '8px',
        fontSize: '12px',
        color: 'var(--text-secondary)'
      }}>
        <strong>💡 Synopsis Tips:</strong> Break down your story scene by scene. Include key plot points, character development, and emotional beats. Use scene breaks to organize different acts or major story segments.
      </div>
    </div>
  );
};

export default SynopsisEditor;