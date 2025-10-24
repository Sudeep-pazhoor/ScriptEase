import { useState, useRef, useEffect } from 'react';

const ScreenplayEditor = ({ scene, onUpdateScene, formatting, project, onUpdateProject }) => {
  const [currentElement, setCurrentElement] = useState('action');
  const [content, setContent] = useState(scene?.content || '');
  const [selectedText, setSelectedText] = useState('');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [textAlign, setTextAlign] = useState('left');
  const [currentFontSize, setCurrentFontSize] = useState(formatting?.fontSize || 12);
  const [currentLineSpacing, setCurrentLineSpacing] = useState(formatting?.lineSpacing || 1.2);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [currentLanguage, setCurrentLanguage] = useState(project?.language || 'English');
  const editorRef = useRef(null);

  useEffect(() => {
    setContent(scene?.content || '');
  }, [scene]);

  useEffect(() => {
    setCurrentFontSize(formatting?.fontSize || 12);
    setCurrentLineSpacing(formatting?.lineSpacing || 1.2);
  }, [formatting]);

  const elementTypes = {
    'scene-heading': { label: 'Scene Heading', shortcut: 'Ctrl+1' },
    'action': { label: 'Action', shortcut: 'Ctrl+2' },
    'character': { label: 'Character', shortcut: 'Ctrl+3' },
    'dialogue': { label: 'Dialogue', shortcut: 'Ctrl+4' },
    'parenthetical': { label: 'Parenthetical', shortcut: 'Ctrl+5' },
    'transition': { label: 'Transition', shortcut: 'Ctrl+6' }
  };

  const handleContentChange = (newContent) => {
    // Save current state to undo stack
    if (content !== newContent) {
      setUndoStack(prev => [...prev.slice(-19), content]); // Keep last 20 states
      setRedoStack([]); // Clear redo stack when new content is added
    }
    
    setContent(newContent);
    onUpdateScene({ content: newContent });
  };

  const handleUndo = () => {
    if (undoStack.length > 0) {
      const previousContent = undoStack[undoStack.length - 1];
      setRedoStack(prev => [content, ...prev.slice(0, 19)]);
      setUndoStack(prev => prev.slice(0, -1));
      setContent(previousContent);
      onUpdateScene({ content: previousContent });
      
      // Update editor content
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
      onUpdateScene({ content: nextContent });
      
      // Update editor content
      if (editorRef.current) {
        editorRef.current.textContent = nextContent;
      }
    }
  };

  const insertElement = (type) => {
    const editor = editorRef.current;
    if (!editor) return;

    const selection = window.getSelection();
    if (selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    
    let elementText = '';
    switch (type) {
      case 'scene-heading':
        elementText = `${scene.intExt}. ${scene.location} - ${scene.timeOfDay}\n\n`;
        break;
      case 'character':
        elementText = 'CHARACTER NAME\n';
        break;
      case 'dialogue':
        elementText = 'Dialogue text here...\n\n';
        break;
      case 'parenthetical':
        elementText = '(parenthetical)\n';
        break;
      case 'transition':
        elementText = 'FADE IN:\n\n';
        break;
      default:
        elementText = 'Action line...\n\n';
    }

    const textNode = document.createTextNode(elementText);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    selection.removeAllRanges();
    selection.addRange(range);
    
    setCurrentElement(type);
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

  const addSceneDescription = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const descriptionText = `\n\n[SCENE ${scene.sceneNumber} DESCRIPTION]\n${scene.description || 'Describe what happens in this scene...'}\n\n`;
    
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    
    const textNode = document.createTextNode(descriptionText);
    range.insertNode(textNode);
    
    // Update scene description
    onUpdateScene({ 
      content: editor.textContent,
      description: scene.description || 'Describe what happens in this scene...'
    });
  };

  return (
    <div className="screenplay-editor" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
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
        {/* Element Type */}
        <select 
          value={currentElement}
          onChange={(e) => setCurrentElement(e.target.value)}
          className="form-select"
          style={{ width: '150px', fontSize: '12px' }}
        >
          {Object.entries(elementTypes).map(([key, value]) => (
            <option key={key} value={key}>{value.label}</option>
          ))}
        </select>
        
        <div style={{ borderLeft: '1px solid var(--border-primary)', height: '24px', margin: '0 8px' }}></div>
        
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
          style={{ width: '140px', fontSize: '12px' }}
          value={formatting?.fontFamily || (currentLanguage === 'Malayalam' ? 'Noto Sans Malayalam' : 'Courier New')}
          onChange={(e) => updateFormatting('fontFamily', e.target.value)}
        >
          {currentLanguage === 'Malayalam' ? (
            <>
              <option value="Noto Sans Malayalam">Noto Sans Malayalam</option>
              <option value="Manjari">Manjari</option>
              <option value="Chilanka">Chilanka</option>
              <option value="Gayathri">Gayathri</option>
              <option value="Courier New">Courier New</option>
            </>
          ) : currentLanguage === 'Hindi' ? (
            <>
              <option value="Noto Sans Devanagari">Noto Sans Devanagari</option>
              <option value="Mangal">Mangal</option>
              <option value="Kokila">Kokila</option>
              <option value="Courier New">Courier New</option>
            </>
          ) : currentLanguage === 'Tamil' ? (
            <>
              <option value="Noto Sans Tamil">Noto Sans Tamil</option>
              <option value="Latha">Latha</option>
              <option value="Vijaya">Vijaya</option>
              <option value="Courier New">Courier New</option>
            </>
          ) : (
            <>
              <option value="Courier New">Courier New</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Arial">Arial</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Georgia">Georgia</option>
            </>
          )}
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
        
        {/* Language Toggle */}
        <select 
          className="form-select"
          style={{ width: '100px', fontSize: '12px' }}
          value={currentLanguage}
          onChange={(e) => {
            setCurrentLanguage(e.target.value);
            onUpdateProject({ ...project, language: e.target.value });
          }}
        >
          <option value="English">English</option>
          <option value="Malayalam">മലയാളം</option>
          <option value="Hindi">हिंदी</option>
          <option value="Tamil">தமிழ்</option>
        </select>
        
        <div style={{ borderLeft: '1px solid var(--border-primary)', height: '24px', margin: '0 8px' }}></div>
        
        {/* Scene Description */}
        <button 
          className="btn btn-primary btn-sm"
          onClick={addSceneDescription}
          title="Add Scene Description"
        >
          📝 Add Description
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
          {/* Scene Header */}
          <div className="scene-header" style={{
            fontWeight: 'bold',
            textTransform: 'uppercase',
            marginBottom: '20px',
            padding: '10px',
            background: 'var(--bg-secondary)',
            borderRadius: '4px',
            fontSize: '14px'
          }}>
            Scene {scene.sceneNumber}: {scene.intExt}. {scene.location} - {scene.timeOfDay}
          </div>
          
          {/* Editor Content */}
          <div 
            ref={editorRef}
            contentEditable
            className="screenplay-content"
            style={{
              minHeight: '500px',
              fontFamily: formatting?.fontFamily || (currentLanguage === 'Malayalam' ? 'Noto Sans Malayalam, Arial' : 'Courier New'),
              fontSize: `${currentFontSize}px`,
              lineHeight: currentLineSpacing,
              whiteSpace: 'pre-wrap',
              outline: 'none',
              color: 'var(--text-primary)',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
              direction: currentLanguage === 'Malayalam' || currentLanguage === 'Hindi' || currentLanguage === 'Tamil' ? 'ltr' : 'ltr'
            }}
            onInput={(e) => handleContentChange(e.target.textContent)}
            onKeyDown={(e) => {
              // Handle keyboard shortcuts
              if (e.ctrlKey) {
                switch (e.key) {
                  case '1':
                    e.preventDefault();
                    insertElement('scene-heading');
                    break;
                  case '2':
                    e.preventDefault();
                    insertElement('action');
                    break;
                  case '3':
                    e.preventDefault();
                    insertElement('character');
                    break;
                  case '4':
                    e.preventDefault();
                    insertElement('dialogue');
                    break;
                  case '5':
                    e.preventDefault();
                    insertElement('parenthetical');
                    break;
                  case '6':
                    e.preventDefault();
                    insertElement('transition');
                    break;
                  case 'z':
                    e.preventDefault();
                    handleUndo();
                    break;
                  case 'y':
                    e.preventDefault();
                    handleRedo();
                    break;
                }
              }
              
              // Auto-format based on content
              if (e.key === 'Enter') {
                setTimeout(() => {
                  const selection = window.getSelection();
                  const text = selection.anchorNode?.textContent || '';
                  
                  if (text.match(/^(INT\.|EXT\.)/)) {
                    setCurrentElement('scene-heading');
                  } else if (text.match(/^[A-Z\s]+$/)) {
                    setCurrentElement('character');
                  } else if (text.match(/^\(/)) {
                    setCurrentElement('parenthetical');
                  } else if (text.match(/(FADE IN:|FADE OUT:|CUT TO:)$/)) {
                    setCurrentElement('transition');
                  } else {
                    setCurrentElement('action');
                  }
                }, 10);
              }
            }}
            onMouseUp={() => {
              const selection = window.getSelection();
              setSelectedText(selection.toString());
            }}
            suppressContentEditableWarning={true}
          >
            {content || 'Start writing your screenplay here...\n\nPress Ctrl+1 for Scene Heading, Ctrl+2 for Action, Ctrl+3 for Character, etc.'}
          </div>
        </div>
      </div>
      
      {/* Quick Insert Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        marginTop: '16px',
        flexWrap: 'wrap',
        padding: '12px',
        background: 'var(--bg-secondary)',
        borderRadius: '8px'
      }}>
        {Object.entries(elementTypes).map(([key, value]) => (
          <button
            key={key}
            className="btn btn-ghost btn-sm"
            onClick={() => insertElement(key)}
            title={value.shortcut}
          >
            {value.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ScreenplayEditor;