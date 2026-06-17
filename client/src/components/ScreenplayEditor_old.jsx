import { useState, useRef, useEffect, useCallback } from 'react';

const ScreenplayEditor = ({ scene, onUpdateScene, formatting, project, onUpdateProject }) => {
  const [content, setContent] = useState(scene?.content || '');
  const [selectedText, setSelectedText] = useState('');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [textAlign, setTextAlign] = useState('left');
  const [currentFontSize, setCurrentFontSize] = useState(formatting?.fontSize || 12);
  const [currentLineSpacing, setCurrentLineSpacing] = useState(formatting?.lineSpacing || 1.5);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [currentLanguage, setCurrentLanguage] = useState(project?.language || 'English');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentElement, setCurrentElement] = useState('action');
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const editorRef = useRef(null);
  const containerRef = useRef(null);

  // Update word count
  const updateWordCount = useCallback((text) => {
    const plainText = text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    const words = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
    setWordCount(words);
  }, []);

  useEffect(() => {
    setContent(scene?.content || '');
  }, [scene]);

  useEffect(() => {
    setCurrentFontSize(formatting?.fontSize || 14);
    setCurrentLineSpacing(formatting?.lineSpacing || 1.5);
  }, [formatting]);

  // Keyboard shortcuts and fullscreen handling
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
      
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            formatText('bold');
            break;
          case 'i':
            e.preventDefault();
            formatText('italic');
            break;
          case 'u':
            e.preventDefault();
            formatText('underline');
            break;
          case 'z':
            if (!e.shiftKey) {
              e.preventDefault();
              handleUndo();
            }
            break;
          case 'y':
            e.preventDefault();
            handleRedo();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, undoStack, redoStack]);

  const elementTypes = {
    'scene-heading': { label: 'Scene Heading', shortcut: 'Ctrl+1' },
    'action': { label: 'Action', shortcut: 'Ctrl+2' },
    'character': { label: 'Character', shortcut: 'Ctrl+3' },
    'dialogue': { label: 'Dialogue', shortcut: 'Ctrl+4' },
    'parenthetical': { label: 'Parenthetical', shortcut: 'Ctrl+5' },
    'transition': { label: 'Transition', shortcut: 'Ctrl+6' }
  };

  const saveCursorPosition = () => {
    if (!editorRef.current) return;
    
    try {
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const preCaretRange = range.cloneRange();
        preCaretRange.selectNodeContents(editorRef.current);
        preCaretRange.setEnd(range.endContainer, range.endOffset);
        setCursorPosition(preCaretRange.toString().length);
      }
    } catch (error) {
      console.warn('Error saving cursor position:', error);
    }
  };

  const restoreCursorPosition = (position) => {
    if (!editorRef.current) return;
    
    try {
      const selection = window.getSelection();
      const range = document.createRange();
      
      // If editor is empty or position is 0, place cursor at start
      if (!editorRef.current.textContent || position <= 0) {
        range.setStart(editorRef.current, 0);
        range.setEnd(editorRef.current, 0);
        selection.removeAllRanges();
        selection.addRange(range);
        return;
      }
      
      let charIndex = 0;
      let nodeStack = [editorRef.current];
      let node, foundStart = false;
      
      while (!foundStart && (node = nodeStack.pop())) {
        if (node.nodeType === Node.TEXT_NODE) {
          const nextCharIndex = charIndex + node.textContent.length;
          if (position >= charIndex && position <= nextCharIndex) {
            const offset = Math.min(position - charIndex, node.textContent.length);
            range.setStart(node, offset);
            range.setEnd(node, offset);
            foundStart = true;
          }
          charIndex = nextCharIndex;
        } else {
          for (let i = node.childNodes.length - 1; i >= 0; i--) {
            nodeStack.push(node.childNodes[i]);
          }
        }
      }
      
      if (foundStart) {
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // Fallback: place cursor at end
        range.selectNodeContents(editorRef.current);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } catch (error) {
      console.warn('Error restoring cursor position:', error);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const createNewPage = () => {
    const newPageId = pages.length + 1;
    const newPage = { id: newPageId, content: '' };
    setPages(prev => [...prev, newPage]);
    setPageCount(prev => prev + 1);
    return newPage;
  };

  const checkPageOverflow = () => {
    if (!editorRef.current) return;
    
    const editor = editorRef.current;
    const computedStyle = getComputedStyle(editor);
    const maxHeight = parseFloat(computedStyle.maxHeight);
    const currentHeight = editor.scrollHeight;
    
    // More precise overflow detection for screenplay
    if (currentHeight > maxHeight * 0.95) { // Trigger at 95% capacity
      if (pages.length === 1) {
        // Create second page
        const newPage = createNewPage();
        
        // Better content splitting for screenplay - split at scene breaks or dialogue
        const content = editor.innerHTML;
        const lines = content.split('<br><br>');
        const midPoint = Math.floor(lines.length * 0.7); // Split at 70% for better flow
        
        const page1Content = lines.slice(0, midPoint).join('<br><br>');
        const page2Content = lines.slice(midPoint).join('<br><br>');
        
        // Update pages state
        setPages(prev => [
          { ...prev[0], content: page1Content },
          { ...prev[1], content: page2Content }
        ]);
        
        // Update editor content
        editor.innerHTML = page1Content;
        
        // Update scene with combined content
        const combinedContent = page1Content + '<br><br>' + page2Content;
        onUpdateScene({ content: combinedContent });
      }
    } else if (currentHeight < maxHeight * 0.8 && pages.length > 1) {
      // Content shrunk, might fit in one page
      const allContent = pages.map(p => p.content).join('<br><br>');
      
      // Test if all content fits in one page
      const tempDiv = document.createElement('div');
      tempDiv.style.cssText = getComputedStyle(editor).cssText;
      tempDiv.innerHTML = allContent;
      document.body.appendChild(tempDiv);
      
      if (tempDiv.scrollHeight <= maxHeight) {
        // Merge back to single page
        setPages([{ id: 1, content: allContent }]);
        setPageCount(1);
        editor.innerHTML = allContent;
      }
      
      document.body.removeChild(tempDiv);
    }
  };

  const handleContentChange = (e, pageIndex = 0) => {
    const newContent = e.target.innerHTML;
    
    // Save current state to undo stack (debounced)
    if (content !== newContent) {
      setUndoStack(prev => [...prev.slice(-19), content]);
      setRedoStack([]);
    }
    
    setContent(newContent);
    updatePageContent(pageIndex, newContent);
    
    // Auto-create new page if current page is full
    setTimeout(() => {
      const editor = pageIndex === 0 ? editorRef.current : pagesRef.current[pageIndex];
      if (editor && editor.scrollHeight > editor.clientHeight * 1.05 && pageIndex === pages.length - 1) {
        createNewPage();
      }
    }, 100);
  };

  // Initialize content when component mounts
  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      const initialContent = scene?.content || '';
      if (initialContent) {
        editorRef.current.innerHTML = initialContent;
        setContent(initialContent);
      }
    }
  }, []);

  // Handle external content changes (like undo/redo)
  useEffect(() => {
    if (editorRef.current && scene?.content !== undefined) {
      const currentContent = editorRef.current.innerHTML;
      const newContent = scene.content || '';
      
      // Only update if content is different and editor is not focused
      if (currentContent !== newContent && document.activeElement !== editorRef.current) {
        editorRef.current.innerHTML = newContent;
        setContent(newContent);
      }
    }
  }, [scene?.content]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (window.scriptUpdateTimeout) {
        clearTimeout(window.scriptUpdateTimeout);
      }
    };
  }, []);

  const handleUndo = () => {
    if (undoStack.length > 0) {
      const currentPos = cursorPosition;
      const previousContent = undoStack[undoStack.length - 1];
      setRedoStack(prev => [content, ...prev.slice(0, 19)]);
      setUndoStack(prev => prev.slice(0, -1));
      setContent(previousContent);
      onUpdateScene({ content: previousContent });
      
      // Update editor content
      if (editorRef.current) {
        editorRef.current.innerHTML = previousContent;
        setTimeout(() => restoreCursorPosition(Math.max(0, currentPos - 1)), 0);
      }
    }
  };

  const handleRedo = () => {
    if (redoStack.length > 0) {
      const currentPos = cursorPosition;
      const nextContent = redoStack[0];
      setUndoStack(prev => [...prev, content]);
      setRedoStack(prev => prev.slice(1));
      setContent(nextContent);
      onUpdateScene({ content: nextContent });
      
      // Update editor content
      if (editorRef.current) {
        editorRef.current.innerHTML = nextContent;
        setTimeout(() => restoreCursorPosition(currentPos + 1), 0);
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

  // Handle page navigation with keyboard shortcuts
  useEffect(() => {
    const handlePageNavigation = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        if (e.key === 'ArrowRight' && currentPageIndex < pages.length - 1) {
          switchToPage(currentPageIndex + 1);
        } else if (e.key === 'ArrowLeft' && currentPageIndex > 0) {
          switchToPage(currentPageIndex - 1);
        }
      }
    };
    
    document.addEventListener('keydown', handlePageNavigation);
    return () => document.removeEventListener('keydown', handlePageNavigation);
  }, [currentPageIndex, pages.length]);

  return (
    <div className={`screenplay-editor ${isFullscreen ? 'fullscreen-editor' : ''}`} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Google Docs-Style Toolbar for Script */}
      <div className="google-docs-toolbar">
        {/* Undo/Redo */}
        <div className="toolbar-group">
          <button 
            className={`toolbar-btn ${undoStack.length === 0 ? 'disabled' : ''}`}
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo (Ctrl+Z)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/>
            </svg>
          </button>
          <button 
            className={`toolbar-btn ${redoStack.length === 0 ? 'disabled' : ''}`}
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Redo (Ctrl+Y)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z"/>
            </svg>
          </button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Element Type */}
        <div className="toolbar-group">
          <select 
            value={currentElement}
            onChange={(e) => setCurrentElement(e.target.value)}
            className="toolbar-select"
            style={{ minWidth: '140px' }}
            title="Script element type"
          >
            {Object.entries(elementTypes).map(([key, value]) => (
              <option key={key} value={key}>{value.label}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-divider"></div>

        {/* Font Family */}
        <div className="toolbar-group">
          <select 
            className="toolbar-select font-family-select"
            value={formatting?.fontFamily || (currentLanguage === 'Malayalam' ? 'Noto Sans Malayalam' : 'Courier New')}
            onChange={(e) => updateFormatting('fontFamily', e.target.value)}
            title="Font family"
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
        </div>

        <div className="toolbar-divider"></div>

        {/* Font Size */}
        <div className="toolbar-group">
          <select 
            className="toolbar-select font-size-select"
            value={currentFontSize}
            onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
            title="Font size"
          >
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
            <option value="11">11</option>
            <option value="12">12</option>
            <option value="14">14</option>
            <option value="16">16</option>
            <option value="18">18</option>
            <option value="20">20</option>
            <option value="24">24</option>
          </select>
        </div>

        <div className="toolbar-divider"></div>

        {/* Text Formatting */}
        <div className="toolbar-group">
          <button 
            className="toolbar-btn"
            onClick={() => formatText('bold')}
            title="Bold (Ctrl+B)"
          >
            <strong>B</strong>
          </button>
          <button 
            className="toolbar-btn"
            onClick={() => formatText('italic')}
            title="Italic (Ctrl+I)"
          >
            <em>I</em>
          </button>
          <button 
            className="toolbar-btn"
            onClick={() => formatText('underline')}
            title="Underline (Ctrl+U)"
          >
            <u>U</u>
          </button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Text Color & Highlight */}
        <div className="toolbar-group">
          <div className="color-picker-wrapper">
            <input
              type="color"
              value={highlightColor}
              onChange={(e) => setHighlightColor(e.target.value)}
              className="color-picker"
              title="Highlight color"
            />
            <button 
              className="toolbar-btn"
              onClick={handleHighlight}
              title="Highlight selected text"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 14l3 3-3 3-3-3 3-3zm0-2L2 8l4-4 4 4-4 4zm11.5-4.5L15 5l-1.5 1.5L15 8l2.5-2.5zm2.5 0L22 5l-2.5-2.5L17 5l2.5 2.5z"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="toolbar-divider"></div>

        {/* Text Alignment */}
        <div className="toolbar-group">
          <button 
            className={`toolbar-btn ${textAlign === 'left' ? 'active' : ''}`}
            onClick={() => handleAlignment('left')}
            title="Align left (Ctrl+Shift+L)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z"/>
            </svg>
          </button>
          <button 
            className={`toolbar-btn ${textAlign === 'center' ? 'active' : ''}`}
            onClick={() => handleAlignment('center')}
            title="Align center (Ctrl+Shift+E)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 15v2h10v-2H7zm-4 6h18v-2H3v2zm0-8h18v-2H3v2zm4-6v2h10V7H7zM3 3v2h18V3H3z"/>
            </svg>
          </button>
          <button 
            className={`toolbar-btn ${textAlign === 'right' ? 'active' : ''}`}
            onClick={() => handleAlignment('right')}
            title="Align right (Ctrl+Shift+R)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 21h18v-2H3v2zm6-4h12v-2H9v2zm-6-4h18v-2H3v2zm6-4h12V7H9v2zM3 3v2h18V3H3z"/>
            </svg>
          </button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Line Spacing */}
        <div className="toolbar-group">
          <select 
            className="toolbar-select line-spacing-select"
            value={currentLineSpacing}
            onChange={(e) => handleLineSpacingChange(parseFloat(e.target.value))}
            title="Line spacing"
          >
            <option value="1.0">Single</option>
            <option value="1.15">1.15</option>
            <option value="1.5">1.5</option>
            <option value="2.0">Double</option>
          </select>
        </div>

        <div className="toolbar-divider"></div>

        {/* Language */}
        <div className="toolbar-group">
          <select 
            className="toolbar-select"
            style={{ minWidth: '100px' }}
            value={currentLanguage}
            onChange={(e) => {
              setCurrentLanguage(e.target.value);
              onUpdateProject({ ...project, language: e.target.value });
            }}
            title="Script language"
          >
            <option value="English">English</option>
            <option value="Malayalam">മലയാളം</option>
            <option value="Hindi">हिंदी</option>
            <option value="Tamil">தமிழ்</option>
          </select>
        </div>

        <div className="toolbar-divider"></div>

        {/* Preview Toggle */}
        <div className="toolbar-group">
          <button 
            className={`toolbar-btn ${showPreview ? 'active' : ''}`}
            onClick={() => setShowPreview(!showPreview)}
            title="Toggle preview panel"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
          </button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Fullscreen Toggle */}
        <div className="toolbar-group">
          <button 
            className="toolbar-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              {isFullscreen ? (
                <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
              ) : (
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
              )}
            </svg>
          </button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Scene Description */}
        <div className="toolbar-group">
          <button 
            className="toolbar-btn"
            onClick={addSceneDescription}
            title="Add scene description"
            style={{ width: 'auto', padding: '0 12px' }}
          >
            Add Description
          </button>
        </div>
      </div>
      
      {/* Google Docs-Style Page Container with Split View */}
      <div className="editor-container" style={{ 
        flex: 1, 
        background: '#f8f9fa', 
        padding: isFullscreen ? '20px 0' : '20px', 
        borderRadius: isFullscreen ? '0' : '8px',
        overflow: 'hidden',
        minHeight: '600px',
        position: 'relative',
        display: 'flex',
        gap: '16px'
      }}>
        {/* Main Editor Area */}
        <div style={{
          flex: showPreview ? '1 1 60%' : '1 1 100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto',
          transition: 'flex 0.3s ease'
        }}>
          {/* Page Navigation */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
            padding: '8px 12px',
            background: 'white',
            borderRadius: '6px',
            border: '1px solid #e0e0e0'
          }}>
            <div style={{ fontSize: '13px', color: '#666', fontWeight: '500' }}>
              Page {currentPageIndex + 1} of {pages.length}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => switchToPage(currentPageIndex - 1)}
                disabled={currentPageIndex === 0}
                style={{
                  padding: '6px 10px',
                  border: '1px solid #ddd',
                  background: currentPageIndex === 0 ? '#f5f5f5' : 'white',
                  borderRadius: '4px',
                  cursor: currentPageIndex === 0 ? 'not-allowed' : 'pointer',
                  opacity: currentPageIndex === 0 ? 0.5 : 1,
                  fontSize: '12px'
                }}
              >
                ← Previous
              </button>
              <button
                onClick={() => switchToPage(currentPageIndex + 1)}
                disabled={currentPageIndex === pages.length - 1}
                style={{
                  padding: '6px 10px',
                  border: '1px solid #ddd',
                  background: currentPageIndex === pages.length - 1 ? '#f5f5f5' : 'white',
                  borderRadius: '4px',
                  cursor: currentPageIndex === pages.length - 1 ? 'not-allowed' : 'pointer',
                  opacity: currentPageIndex === pages.length - 1 ? 0.5 : 1,
                  fontSize: '12px'
                }}
              >
                Next →
              </button>
            </div>
          </div>

          {/* Document Pages */}
          <div style={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            justifyContent: 'center'
          }}>
            {/* Current Page Display */}
            {pages.length > 0 && (
              <div style={{
                width: '900px',
                minHeight: '11in',
                maxHeight: '11in',
                background: 'white',
                padding: '1in',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                borderRadius: '4px',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid #e0e0e0'
              }}>
                {/* Scene Header - Only on first page */}
                {currentPageIndex === 0 && (
                  <div style={{
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    marginBottom: '30px',
                    fontSize: '12px',
                    color: '#000000',
                    borderBottom: '1px solid #e0e0e0',
                    paddingBottom: '10px'
                  }}>
                    Scene {scene.sceneNumber}: {scene.intExt}. {scene.location} - {scene.timeOfDay}
                  </div>
                )}
              
                {/* Page Content */}
                <div 
                  ref={currentPageIndex === 0 ? editorRef : (el) => pagesRef.current[currentPageIndex] = el}
                  contentEditable
                  className="google-docs-editor screenplay-content page-content"
                  style={{
                    minHeight: currentPageIndex === 0 ? 'calc(11in - 3.5in)' : 'calc(11in - 2in)',
                    maxHeight: currentPageIndex === 0 ? 'calc(11in - 3.5in)' : 'calc(11in - 2in)',
                  fontFamily: formatting?.fontFamily || (currentLanguage === 'Malayalam' ? 'Noto Sans Malayalam, Arial' : 'Courier New'),
                  fontSize: `${currentFontSize}px`,
                  lineHeight: currentLineSpacing,
                  outline: 'none',
                  color: '#000000',
                  border: 'none',
                  background: 'transparent',
                  textAlign: textAlign,
                  caretColor: '#4285f4',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  whiteSpace: 'pre-wrap',
                  direction: currentLanguage === 'Malayalam' || currentLanguage === 'Hindi' || currentLanguage === 'Tamil' ? 'ltr' : 'ltr',
                    overflow: 'hidden'
                  }}
                  onInput={(e) => handleContentChange(e, currentPageIndex)}
                  onFocus={(e) => {
                    e.target.style.outline = '2px solid #4285f4';
                    e.target.style.outlineOffset = '2px';
                  }}
                  onBlur={(e) => {
                    e.target.style.outline = 'none';
                  }}
                  onMouseUp={() => {
                    const selection = window.getSelection();
                    setSelectedText(selection.toString());
                    saveCursorPosition();
                  }}
                  onKeyUp={saveCursorPosition}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      document.execCommand('insertHTML', false, '<br><br>');
                      saveCursorPosition();
                      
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
                      return;
                    }
                    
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
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData('text/plain');
                    document.execCommand('insertText', false, text);
                    saveCursorPosition();
                  }}
                  suppressContentEditableWarning={true}
                  data-placeholder={currentPageIndex === 0 ? "Start writing your screenplay here..." : ""}
                  dangerouslySetInnerHTML={{ __html: pages[currentPageIndex]?.content || '' }}
                />
              
                {/* Page Number */}
                <div style={{
                  position: 'absolute',
                  bottom: '0.5in',
                  right: '1in',
                  fontSize: '12px',
                  color: '#666',
                  fontFamily: 'Arial'
                }}>
                  {currentPageIndex + 1}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview Panel */}
        {showPreview && (
          <div style={{
            flex: '1 1 40%',
            display: 'flex',
            flexDirection: 'column',
            background: 'white',
            borderRadius: '6px',
            border: '1px solid #e0e0e0',
            overflow: 'hidden',
            transition: 'flex 0.3s ease'
          }}>
            <div style={{
              padding: '12px 16px',
              borderBottom: '1px solid #e0e0e0',
              background: '#f8f9fa',
              fontWeight: '600',
              fontSize: '13px',
              color: '#333'
            }}>
              Preview
            </div>
            <div style={{
              flex: 1,
              overflow: 'auto',
              padding: '16px',
              fontSize: '13px',
              lineHeight: '1.6',
              color: '#333',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              <div style={{ marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #e0e0e0' }}>
                <div style={{ fontSize: '11px', color: '#999', marginBottom: '6px', textTransform: 'uppercase' }}>Scene Info</div>
                <div><strong>Scene {scene.sceneNumber}:</strong> {scene.intExt}. {scene.location}</div>
                <div><strong>Time:</strong> {scene.timeOfDay}</div>
              </div>
              
              <div style={{ marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #e0e0e0' }}>
                <div style={{ fontSize: '11px', color: '#999', marginBottom: '6px', textTransform: 'uppercase' }}>Content Preview</div>
                <div style={{ color: '#666' }}>
                  {pages[currentPageIndex]?.content?.replace(/<[^>]*>/g, '').substring(0, 300) || 'No content yet...'}
                  {pages[currentPageIndex]?.content?.replace(/<[^>]*>/g, '').length > 300 ? '...' : ''}
                </div>
              </div>
              
              <div>
                <div style={{ fontSize: '11px', color: '#999', marginBottom: '6px', textTransform: 'uppercase' }}>Statistics</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  <div>Words: {pages[currentPageIndex]?.content?.replace(/<[^>]*>/g, '').split(/\s+/).filter(w => w).length || 0}</div>
                  <div>Pages: {pages.length}</div>
                  <div>Current: Page {currentPageIndex + 1}</div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Page Indicator */}
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          fontSize: '12px',
          fontFamily: 'Arial',
          zIndex: 999,
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(10px)'
        }}>
          {pageCount === 1 ? 'Page 1' : `Pages 1-${pageCount}`} • Script
        </div>

        {/* Fullscreen Exit Button */}
        {isFullscreen && (
          <button
            className="fullscreen-exit-btn"
            onClick={toggleFullscreen}
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              background: '#4285f4',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              zIndex: 1000,
              transition: 'all 0.2s ease'
            }}
            title="Exit fullscreen (Esc)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        )}
      </div>
      
      {/* Quick Insert Buttons */}
      {!isFullscreen && (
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
      )}
    </div>
  );
};

export default ScreenplayEditor;