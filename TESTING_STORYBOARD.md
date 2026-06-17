# Testing Storyboard DocEditor

## How to Test

1. **Start the development server:**
   ```bash
   cd client
   npm run dev
   ```

2. **Open browser to http://localhost:5173**

3. **Open a project → Navigate to Storyboard view**

4. **Add a shot:**
   - Click "+ Add Shot" button
   - Editor should switch to "Paper" view automatically

5. **Type some text:**
   - Click in the white editor area
   - Start typing
   - Watch the console for logs:
     ```
     [DocEditor] Input detected, starting save...
     [DocEditor] Saving HTML: <p>your text...</p>...
     [DocEditor] Save complete
     ```

6. **Check save status indicator:**
   - While typing: should show "● Saving…" in orange
   - After 1.5s of no typing: should show "✓ Saved" in green

7. **Check backend save:**
   - Open browser DevTools → Network tab
   - After "✓ Saved" appears, should see a PUT request to `/api/projects/:id` within 2 seconds
   - Response should be 200 OK

8. **Test page calculation:**
   - Type enough content to fill multiple "pages" (just keep typing)
   - Watch status bar: "Pages: ~2", "Pages: ~3", etc.
   - Page backgrounds should stack vertically behind your text

9. **Test formatting:**
   - Select some text
   - Change font size dropdown
   - Only selected text should change size

10. **Test Malayalam:**
    - Change language dropdown to "മലയാളം"
    - Font should switch to "Noto Sans Malayalam"
    - Type Malayalam text (use OS input method)

11. **Test print:**
    - Press Ctrl+P (or Cmd+P)
    - Print preview should show:
      - Clean pages
      - No toolbar
      - Reasonable page breaks

## Common Issues

### "No change" — Editor doesn't respond to typing

**Symptoms:**
- Text appears but save status never changes
- Console logs don't appear

**Causes:**
1. `editorRef.current` is null
2. `onInput` handler not firing
3. React not re-rendering

**Debug:**
```javascript
// Add to DocEditor.jsx handleInput:
console.log('editorRef:', editorRef.current);
console.log('Has onSave callback:', typeof onSave);
```

### "Saving fails" — Status shows Saving but never Saved

**Symptoms:**
- Console shows "[DocEditor] Input detected" but not "[DocEditor] Saving HTML"
- Status stuck on "● Saving…"

**Causes:**
1. `saveTimer` being cleared before it fires
2. `editorRef.current` becomes null before save
3. `onSave` is undefined

**Debug:**
```javascript
// Add logging to saveTimer callback:
saveTimer.current = setTimeout(() => {
  console.log('Timer fired!', editorRef.current, onSave);
  // rest of save logic...
}, 1500);
```

### Content doesn't persist after refresh

**Symptoms:**
- Type, see "✓ Saved", refresh page, content is gone

**Causes:**
1. Backend auto-save failing (check Network tab)
2. initialHTML not being passed from storyboard data
3. Shot's `notes` field not being read on load

**Debug:**
```javascript
// In StoryboardPanel.jsx, log the shot data:
console.log('Current shot:', shot);
console.log('Shot notes:', shot?.notes);
```

## Architecture Recap

```
User types in DocEditor
         ↓
    onInput fires
         ↓
    (wait 1500ms)
         ↓
    onSave(html) called
         ↓
    updateShot(index, {notes: html})
         ↓
    onUpdateScene(sceneIndex, {storyboard: updated})
         ↓
    Editor.jsx updateScene()
         ↓
    setProject({...prev, scenes: updated})
         ↓
    useEffect detects project change
         ↓
    (wait 2000ms)
         ↓
    axios.put('/api/projects/:id', project)
         ↓
    MongoDB updated
```

## Expected Behavior

✅ Typing feels smooth and responsive
✅ Save status updates within 1.5s of stopping typing
✅ Content persists after page refresh
✅ Page backgrounds stack correctly as content grows
✅ Malayalam fonts render properly
✅ Print preview shows clean pages

## Browser Console Commands

Test save manually:
```javascript
// Get the DocEditor instance
const editor = document.querySelector('[contenteditable]');
console.log('Editor content:', editor.innerHTML);

// Trigger input event
editor.dispatchEvent(new Event('input', { bubbles: true }));
```

Check React state:
```javascript
// In DevTools React tab, find StoryboardPanel component
// Inspect props and state:
// - selectedShot (should be 0, 1, 2...)
// - storyboard array (each shot should have .notes field)
```

