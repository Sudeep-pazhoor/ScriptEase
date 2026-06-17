import { useState, useRef, useEffect, useCallback, useMemo } from 'react';

const ScreenplayEditor = ({ scene, onUpdateScene, formatting, project, onUpdateProject }) => {
  const [wordCount, setWordCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(project?.language || 'English');
  const [pageCount, setPageCount] = useState(1);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [currentElementType, setCurrentElementType] = useState('action');

  const editorRef = useRef(null);
  const containerRef = useRef(null);
  const isFocused = useRef(false);   // true while user is typing
  const saveTimer = useRef(null);
  const paginationTimer = useRef(null);

  const getActiveBlock = (editorEl) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    let node = sel.getRangeAt(0).startContainer;
    while (node && node !== editorEl) {
      if (node.nodeType === Node.ELEMENT_NODE && (node.tagName === 'P' || node.tagName === 'DIV' || node.classList?.contains('script-element'))) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  };

  const repaginate = useCallback((editorEl) => {
    if (!editorEl) return;

    // 1. Save selection/caret position using temporary markers
    const selection = window.getSelection();
    let startMarker = null;
    let endMarker = null;

    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editorEl.contains(range.commonAncestorContainer)) {
        // Create markers
        startMarker = document.createElement('span');
        startMarker.className = 'caret-marker-start';
        startMarker.style.display = 'none';
        startMarker.innerHTML = '&#8203;';
        
        endMarker = document.createElement('span');
        endMarker.className = 'caret-marker-end';
        endMarker.style.display = 'none';
        endMarker.innerHTML = '&#8203;';

        const endRange = range.cloneRange();
        endRange.collapse(false);
        endRange.insertNode(endMarker);

        const startRange = range.cloneRange();
        startRange.collapse(true);
        startRange.insertNode(startMarker);
      }
    }

    // Helper to clone DOM node structure up to text character count (preserves HTML formatting tags)
    function cloneUpToCharCount(node, maxChars) {
      if (maxChars <= 0) return { node: null, charsUsed: 0 };
      
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (text.length <= maxChars) {
          return { node: node.cloneNode(true), charsUsed: text.length };
        } else {
          const cloned = document.createTextNode(text.substring(0, maxChars));
          return { node: cloned, charsUsed: maxChars };
        }
      }
      
      if (node.nodeType === Node.ELEMENT_NODE) {
        const clonedElement = node.cloneNode(false);
        let totalChars = 0;
        
        for (let i = 0; i < node.childNodes.length; i++) {
          const child = node.childNodes[i];
          const { node: clonedChild, charsUsed } = cloneUpToCharCount(child, maxChars - totalChars);
          if (clonedChild) {
            clonedElement.appendChild(clonedChild);
          }
          totalChars += charsUsed;
          if (totalChars >= maxChars) break;
        }
        
        return { node: clonedElement, charsUsed: totalChars };
      }
      
      return { node: null, charsUsed: 0 };
    }

    // Helper to clone DOM node structure starting FROM text character count (preserves remaining HTML formatting)
    function cloneFromCharCount(node, skipChars) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (skipChars >= text.length) {
          return { node: null, charsSkipped: text.length };
        } else {
          const cloned = document.createTextNode(text.substring(skipChars));
          return { node: cloned, charsSkipped: text.length };
        }
      }
      
      if (node.nodeType === Node.ELEMENT_NODE) {
        const clonedElement = node.cloneNode(false);
        let totalSkipped = 0;
        
        for (let i = 0; i < node.childNodes.length; i++) {
          const child = node.childNodes[i];
          const { node: clonedChild, charsSkipped } = cloneFromCharCount(child, Math.max(0, skipChars - totalSkipped));
          if (clonedChild) {
            clonedElement.appendChild(clonedChild);
          }
          totalSkipped += charsSkipped;
        }
        
        if (clonedElement.childNodes.length > 0 || node.childNodes.length === 0) {
          return { node: clonedElement, charsSkipped: totalSkipped };
        } else {
          return { node: null, charsSkipped: totalSkipped };
        }
      }
      
      return { node: null, charsSkipped: 0 };
    }

    // 2. Gather all content blocks across all existing pages
    const blocks = [];
    const pageDivs = editorEl.querySelectorAll('.editor-page');

    pageDivs.forEach(page => {
      const contentArea = page.querySelector('.page-content-area');
      if (contentArea) {
        Array.from(contentArea.childNodes).forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) {
            if (node.textContent.trim()) {
              const p = document.createElement('p');
              p.className = 'script-element action';
              p.textContent = node.textContent;
              blocks.push(p);
            }
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            blocks.push(node);
          }
        });
      }
    });

    // Check for elements directly under editorEl (fallback)
    Array.from(editorEl.childNodes).forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('editor-page')) {
        blocks.push(node);
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        const p = document.createElement('p');
        p.className = 'script-element action';
        p.textContent = node.textContent;
        blocks.push(p);
      }
    });

    // 3. Clear the editor contents
    editorEl.innerHTML = '';

    // Helper to create page element
    function createPageElement(num) {
      const page = document.createElement('div');
      page.className = 'editor-page';
      page.setAttribute('data-page-num', num);
      
      const contentArea = document.createElement('div');
      contentArea.className = 'page-content-area';
      page.appendChild(contentArea);

      const pageNumber = document.createElement('div');
      pageNumber.className = 'page-number';
      pageNumber.contentEditable = 'false';
      pageNumber.innerText = `Page ${num}`;
      page.appendChild(pageNumber);

      return page;
    }

    // 4. Distribute blocks into pages
    let currentPageNum = 1;
    let currentPage = createPageElement(currentPageNum);
    editorEl.appendChild(currentPage);
    let currentArea = currentPage.querySelector('.page-content-area');

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];

      // Handle list items splitting if it is a list
      if (block.tagName === 'UL' || block.tagName === 'OL') {
        currentArea.appendChild(block);
        
        // Check if list causes overflow
        if (currentArea.children.length > 1 && currentArea.scrollHeight > currentArea.clientHeight) {
          const items = Array.from(block.children);
          if (items.length > 1) {
            currentArea.removeChild(block);
            
            const nextList = document.createElement(block.tagName);
            nextList.className = block.className;
            
            currentArea.appendChild(block);
            
            for (let j = items.length - 1; j >= 0; j--) {
              const item = items[j];
              nextList.insertBefore(item, nextList.firstChild);
              
              if (block.children.length === 0 || currentArea.scrollHeight <= currentArea.clientHeight) {
                break;
              }
            }
            
            if (block.children.length === 0) {
              currentArea.removeChild(block);
            }
            
            if (nextList.children.length > 0) {
              blocks.splice(i + 1, 0, nextList);
            }
            continue;
          }
        }
      } else {
        currentArea.appendChild(block);
      }

      // Check for overflow
      if (currentArea.children.length > 1 && currentArea.scrollHeight > currentArea.clientHeight) {
        // Try word-by-word paragraph splitting across pages
        if (block.tagName === 'P' || block.tagName === 'DIV') {
          const words = block.innerText.trim().split(/\s+/);
          if (words.length > 1) {
            currentArea.removeChild(block);
            
            let fitWordCount = 0;
            let tempBlockA = null;
            
            let low = 1;
            let high = words.length - 1;
            
            while (low <= high) {
              const mid = Math.floor((low + high) / 2);
              const textLength = words.slice(0, mid).join(' ').length;
              const { node: blockA } = cloneUpToCharCount(block, textLength);
              
              if (blockA) {
                currentArea.appendChild(blockA);
                const isFit = currentArea.scrollHeight <= currentArea.clientHeight;
                currentArea.removeChild(blockA);
                
                if (isFit) {
                  fitWordCount = mid;
                  tempBlockA = blockA;
                  low = mid + 1;
                } else {
                  high = mid - 1;
                }
              } else {
                high = mid - 1;
              }
            }
            
            if (fitWordCount > 0 && tempBlockA) {
              currentArea.appendChild(tempBlockA);
              
              const skipLength = words.slice(0, fitWordCount).join(' ').length + 1;
              const { node: blockB } = cloneFromCharCount(block, skipLength);
              if (blockB) {
                blocks.splice(i + 1, 0, blockB);
              }
              continue;
            } else {
              currentArea.appendChild(block);
            }
          }
        }

        // Move entire block to next page
        currentArea.removeChild(block);

        currentPageNum++;
        currentPage = createPageElement(currentPageNum);
        editorEl.appendChild(currentPage);
        currentArea = currentPage.querySelector('.page-content-area');

        currentArea.appendChild(block);
      }
    }

    // Ensure we have at least one empty page
    if (editorEl.children.length === 0) {
      editorEl.appendChild(createPageElement(1));
    }

    // Update page count
    setPageCount(currentPageNum);

    // 5. Restore selection/caret position
    const startMarkerFound = editorEl.querySelector('.caret-marker-start');
    const endMarkerFound = editorEl.querySelector('.caret-marker-end');

    if (startMarkerFound && endMarkerFound) {
      try {
        const range = document.createRange();
        range.setStartBefore(startMarkerFound);
        range.setEndBefore(endMarkerFound);

        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        startMarkerFound.parentNode.removeChild(startMarkerFound);
        endMarkerFound.parentNode.removeChild(endMarkerFound);
      } catch (err) {
        console.warn('Caret restoration failed:', err);
      }
    } else if (startMarkerFound) {
      try {
        const parent = startMarkerFound.parentNode;
        const index = Array.from(parent.childNodes).indexOf(startMarkerFound);
        
        const range = document.createRange();
        
        let targetNode = parent;
        let targetOffset = index;
        
        const prevSibling = startMarkerFound.previousSibling;
        const nextSibling = startMarkerFound.nextSibling;
        
        if (prevSibling && prevSibling.nodeType === Node.TEXT_NODE) {
          targetNode = prevSibling;
          targetOffset = prevSibling.textContent.length;
        } else if (nextSibling && nextSibling.nodeType === Node.TEXT_NODE) {
          targetNode = nextSibling;
          targetOffset = 0;
        }

        range.setStart(targetNode, targetOffset);
        range.collapse(true);

        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        parent.removeChild(startMarkerFound);
      } catch (err) {
        console.warn('Caret restoration failed:', err);
      }
    }
  }, []);

  const recalcStats = useCallback((el) => {
    if (!el) return;
    const plain = el.innerText || '';
    const words = plain.trim() ? plain.trim().split(/\s+/).length : 0;
    setWordCount(words);
    
    const pages = el.querySelectorAll('.editor-page').length;
    setPageCount(Math.max(1, pages));
  }, []);

  const updateToolbarElementType = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const activeBlock = getActiveBlock(el);
    if (activeBlock) {
      if (activeBlock.classList.contains('scene-heading')) setCurrentElementType('scene-heading');
      else if (activeBlock.classList.contains('character')) setCurrentElementType('character');
      else if (activeBlock.classList.contains('dialogue')) setCurrentElementType('dialogue');
      else if (activeBlock.classList.contains('parenthetical')) setCurrentElementType('parenthetical');
      else if (activeBlock.classList.contains('transition')) setCurrentElementType('transition');
      else setCurrentElementType('action');
    }
  }, []);

  // Populate editor only when scene changes AND editor is not focused
  useEffect(() => {
    const el = editorRef.current;
    if (!el || isFocused.current) return;
    
    const content = scene?.content || '';
    if (content.includes('editor-page')) {
      el.innerHTML = content;
    } else if (content.trim()) {
      el.innerHTML = `<div class="editor-page"><div class="page-content-area">${content}</div></div>`;
      repaginate(el);
    } else {
      const initialText = `${scene?.intExt || 'INT'}. ${scene?.location || 'LOCATION'} - ${scene?.timeOfDay || 'DAY'}`;
      el.innerHTML = `<div class="editor-page" data-page-num="1"><div class="page-content-area"><p class="script-element scene-heading">${initialText}</p><p class="script-element action"><br></p></div><div class="page-number" contenteditable="false">Page 1</div></div>`;
    }
    recalcStats(el);
    updateToolbarElementType();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene?.sceneNumber]);

  useEffect(() => {
    const handler = () => recalcStats(editorRef.current);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [recalcStats]);

  const handleInput = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    setSaveStatus('saving');

    // Auto-Scene Heading conversion (INT. or EXT. starting line)
    const activeBlock = getActiveBlock(el);
    if (activeBlock) {
      const text = activeBlock.innerText.trim().toUpperCase();
      const isSceneHeading = text.startsWith('INT.') || text.startsWith('EXT.') ||
                            text.startsWith('INT ') || text.startsWith('EXT ') ||
                            text.startsWith('INT/') || text.startsWith('ഇന്റ.') ||
                            text.startsWith('എക്സ്.');
      if (isSceneHeading && !activeBlock.classList.contains('scene-heading')) {
        activeBlock.className = 'script-element scene-heading';
        activeBlock.innerText = activeBlock.innerText.toUpperCase();
        
        const range = document.createRange();
        range.selectNodeContents(activeBlock);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }

    // Debounce pagination to 250ms for smooth typing
    clearTimeout(paginationTimer.current);
    paginationTimer.current = setTimeout(() => {
      repaginate(el);
      recalcStats(el);
      updateToolbarElementType();

      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        onUpdateScene({ ...scene, content: el.innerHTML });
        setSaveStatus('saved');
      }, 1000);
    }, 250);
  }, [scene, onUpdateScene, repaginate, recalcStats, updateToolbarElementType]);

  const handleKeyDown = useCallback((e) => {
    const el = editorRef.current;
    if (!el) return;

    if (e.key === 'Enter') {
      const activeBlock = getActiveBlock(el);
      if (activeBlock) {
        e.preventDefault();
        
        let currentType = 'action';
        if (activeBlock.classList.contains('scene-heading')) currentType = 'scene-heading';
        else if (activeBlock.classList.contains('character')) currentType = 'character';
        else if (activeBlock.classList.contains('dialogue')) currentType = 'dialogue';
        else if (activeBlock.classList.contains('parenthetical')) currentType = 'parenthetical';
        else if (activeBlock.classList.contains('transition')) currentType = 'transition';

        let nextType = 'action';
        if (currentType === 'scene-heading') nextType = 'action';
        else if (currentType === 'character') nextType = 'dialogue';
        else if (currentType === 'dialogue') nextType = 'action';
        else if (currentType === 'parenthetical') nextType = 'dialogue';
        else if (currentType === 'transition') nextType = 'action';

        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);

          const nextBlock = document.createElement('p');
          nextBlock.className = `script-element ${nextType}`;

          const splitRange = document.createRange();
          splitRange.setStart(range.startContainer, range.startOffset);
          splitRange.setEndAfter(activeBlock.lastChild || activeBlock);

          const extractedFragment = splitRange.extractContents();
          nextBlock.appendChild(extractedFragment);

          if (nextBlock.innerText.trim() === '') {
            nextBlock.innerHTML = '<br>';
          }
          if (activeBlock.innerText.trim() === '') {
            activeBlock.innerHTML = '<br>';
          }

          activeBlock.parentNode.insertBefore(nextBlock, activeBlock.nextSibling);

          const newRange = document.createRange();
          newRange.setStart(nextBlock, 0);
          newRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(newRange);
        }

        repaginate(el);
        recalcStats(el);
        updateToolbarElementType();
        return;
      }
    }
    
    if (e.key === 'Tab') {
      const activeBlock = getActiveBlock(el);
      if (activeBlock) {
        e.preventDefault();
        
        let currentType = 'action';
        if (activeBlock.classList.contains('scene-heading')) currentType = 'scene-heading';
        else if (activeBlock.classList.contains('character')) currentType = 'character';
        else if (activeBlock.classList.contains('dialogue')) currentType = 'dialogue';
        else if (activeBlock.classList.contains('parenthetical')) currentType = 'parenthetical';
        else if (activeBlock.classList.contains('transition')) currentType = 'transition';

        let nextType = currentType;
        if (currentType === 'action') nextType = 'character';
        else if (currentType === 'dialogue') {
          nextType = 'parenthetical';
          let text = activeBlock.innerText.trim();
          if (text && !text.startsWith('(')) {
            activeBlock.innerText = `(${text})`;
          } else if (!text) {
            activeBlock.innerHTML = '(<br>)';
          }
        }
        else if (currentType === 'character') nextType = 'transition';
        else if (currentType === 'transition') nextType = 'scene-heading';
        else if (currentType === 'scene-heading') nextType = 'action';

        activeBlock.className = `script-element ${nextType}`;

        if (nextType === 'character' || nextType === 'transition' || nextType === 'scene-heading') {
          activeBlock.innerText = activeBlock.innerText.toUpperCase();
        }

        const range = document.createRange();
        range.selectNodeContents(activeBlock);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        repaginate(el);
        recalcStats(el);
        updateToolbarElementType();
        return;
      }
    }
  }, [repaginate, recalcStats, updateToolbarElementType]);

  const applyScriptElementStyle = (type) => {
    const el = editorRef.current;
    if (!el) return;
    const activeBlock = getActiveBlock(el);
    if (activeBlock) {
      activeBlock.className = `script-element ${type}`;
      if (type === 'character' || type === 'transition' || type === 'scene-heading') {
        activeBlock.innerText = activeBlock.innerText.toUpperCase();
      }
      el.focus();
      repaginate(el);
      recalcStats(el);
      setCurrentElementType(type);
    }
  };

  // Font Selection based on language
  const fonts = useMemo(() => {
    if (currentLanguage === 'Malayalam') {
      return [
        { name: 'Noto Sans Malayalam', value: 'Noto Sans Malayalam' },
        { name: 'Manjari', value: 'Manjari' },
        { name: 'Chilanka', value: 'Chilanka' },
        { name: 'Gayathri', value: 'Gayathri' },
        { name: 'Courier New', value: 'Courier New' }
      ];
    }
    return [
      { name: 'Courier New', value: 'Courier New' },
      { name: 'Times New Roman', value: 'Times New Roman' },
      { name: 'Arial', value: 'Arial' },
      { name: 'Helvetica', value: 'Helvetica' }
    ];
  }, [currentLanguage]);

  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  return (
    <div className={`screenplay-editor-v2 ${isFullscreen ? 'fullscreen-editor' : ''}`} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Google Docs Toolbar */}
      <div className="google-docs-toolbar" style={{ borderBottom: '1px solid var(--border-primary)', padding: '8px 24px', flexShrink: 0, flexWrap: 'wrap' }}>
        
        {/* Script Element selector */}
        <div className="toolbar-group">
          <select 
            className="toolbar-select" 
            style={{ minWidth: 140 }}
            value={currentElementType}
            onChange={(e) => applyScriptElementStyle(e.target.value)}
          >
            <option value="action">Action</option>
            <option value="scene-heading">Scene Heading</option>
            <option value="character">Character</option>
            <option value="dialogue">Dialogue</option>
            <option value="parenthetical">Parenthetical</option>
            <option value="transition">Transition</option>
          </select>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <select 
            className="toolbar-select font-family-select"
            value={formatting?.fontFamily || fonts[0].value}
            onChange={(e) => onUpdateProject({ ...project, formatting: { ...formatting, fontFamily: e.target.value } })}
            style={{ minWidth: '160px' }}
          >
            {fonts.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
          </select>
          
          <select 
            className="toolbar-select"
            value={formatting?.fontSize || 12}
            onChange={(e) => onUpdateProject({ ...project, formatting: { ...formatting, fontSize: parseInt(e.target.value) } })}
          >
            {[10, 11, 12, 14, 16, 18, 20].map(s => <option key={s} value={s}>{s}pt</option>)}
          </select>
        </div>

        <div className="toolbar-divider"></div>

        <div className="toolbar-group">
          <button className="toolbar-btn" onClick={() => formatText('bold')} title="Bold"><strong>B</strong></button>
          <button className="toolbar-btn" onClick={() => formatText('italic')} title="Italic"><em>I</em></button>
          <button className="toolbar-btn" onClick={() => formatText('underline')} title="Underline"><u>U</u></button>
          <button className="toolbar-btn" onClick={() => formatText('strikeThrough')} title="Strikethrough"><s>S</s></button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Alignment */}
        <div className="toolbar-group">
          <button className="toolbar-btn" onClick={() => formatText('justifyLeft')} title="Align Left">&#8676;</button>
          <button className="toolbar-btn" onClick={() => formatText('justifyCenter')} title="Center">&#8677;</button>
          <button className="toolbar-btn" onClick={() => formatText('justifyRight')} title="Align Right">&#8678;</button>
          <button className="toolbar-btn" onClick={() => formatText('justifyFull')} title="Justify">&#8644;</button>
        </div>

        <div className="toolbar-divider"></div>

        {/* Lists */}
        <div className="toolbar-group">
          <button className="toolbar-btn" onClick={() => formatText('insertUnorderedList')} title="Bullet List">&#8226;&#8212;</button>
          <button className="toolbar-btn" onClick={() => formatText('insertOrderedList')} title="Numbered List">1&#8212;</button>
        </div>

        <div className="toolbar-divider"></div>

        <div className="toolbar-group">
          <select 
            className="toolbar-select"
            value={currentLanguage}
            onChange={(e) => setCurrentLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Malayalam">മലയാളം</option>
          </select>
        </div>

        <div className="toolbar-group" style={{ marginLeft: 'auto' }}>
          <span style={{ fontSize: 11, color: saveStatus === 'saved' ? '#4caf50' : '#ff9800', marginRight: 10 }}>
            {saveStatus === 'saved' ? '✓ Saved' : '● Saving…'}
          </span>
          <button className="toolbar-btn" onClick={toggleFullscreen}>
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
        </div>
      </div>

      {/* Document Container */}
      <div 
        className="document-container" 
        ref={containerRef} 
        style={{ 
          flex: 1, 
          overflowY: 'auto', 
          background: '#f0f2f5', 
          padding: '40px 0' 
        }}
      >
        <div 
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onFocus={() => { isFocused.current = true; }}
          onBlur={() => { isFocused.current = false; }}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onKeyUp={updateToolbarElementType}
          onClick={updateToolbarElementType}
          className={`google-docs-editor ${currentLanguage === 'Malayalam' ? 'malayalam-text' : ''}`}
          style={{
            width: '210mm',
            margin: '0 auto',
            outline: 'none',
            fontFamily: formatting?.fontFamily || (currentLanguage === 'Malayalam' ? 'Noto Sans Malayalam' : 'Courier New'),
            fontSize: `${formatting?.fontSize || 12}px`,
            lineHeight: formatting?.lineSpacing || 1.5,
            caretColor: '#d4a017',
          }}
          data-placeholder="Start writing your screenplay here…"
        />
      </div>

      {/* Bottom Status Bar */}
      <div style={{ 
        padding: '8px 24px', 
        background: 'var(--bg-primary)', 
        borderTop: '1px solid var(--border-primary)',
        fontSize: '12px',
        display: 'flex',
        justifyContent: 'space-between',
        color: 'var(--text-secondary)',
        flexShrink: 0
      }}>
        <div>Words: {wordCount}</div>
        <div>Language: {currentLanguage} | Pages: {pageCount}</div>
      </div>
    </div>
  );
};

export default ScreenplayEditor;
