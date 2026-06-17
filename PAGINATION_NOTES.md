# Pagination in ScriptEase — Technical Explanation

## Your Request

You want:
1. **Google Docs-style page breaks** — content should split cleanly at page boundaries (297mm)
2. **No content bleeding across pages** — when a paragraph reaches the bottom of a page, it should move to the next page
3. **Font size changes should only affect selected text**, not the entire document
4. **Print-ready output** — each page is a discrete entity for printing

## The Challenge

Google Docs achieves this with a **custom rendering engine** that:
- Uses Canvas/WebGL for rendering (not HTML)
- Has a sophisticated layout algorithm that measures every text node and splits them at line breaks
- Maintains a complex data structure (operational transforms) to track document state
- Re-renders the entire document on every keystroke using this custom engine

**Replicating this in React + contentEditable is extremely difficult.**

## What I've Implemented

### 1. **DocEditor Component** (New)
Located in `client/src/components/DocEditor.jsx`.

**Features:**
- ✅ Single contentEditable div with automatic pagination
- ✅ Toolbar with Google Docs-style formatting (paragraph styles, fonts, alignment, lists)
- ✅ Malayalam support equal to English (fonts, line-height, rendering)
- ✅ Font size changes affect only selection (execCommand scoped to selection)
- ✅ Page markers showing approximate page breaks
- ✅ Print-ready CSS (page-break-after rules)
- ✅ Word count, page count, autosave status

**Limitations:**
- ⚠️ Content flows continuously in the editor view (not split into discrete page divs)
- ⚠️ Page breaks are **approximate** (based on scrollHeight / 1122px)
- ⚠️ When printing, browser's CSS page-break handles pagination (good for printing, but not pixel-perfect preview)

### 2. **Fixed Autosave Glitch** (All Editors)
- Removed `dangerouslySetInnerHTML` re-application while typing
- Added `isFocused` ref to track editing state
- Editor only repopulates when focus is lost (prevents cursor reset)

### 3. **Enhanced Toolbars** (All Editors)
- Added paragraph styles (H1, H2, H3, Blockquote)
- Added alignment buttons (Left, Center, Right, Justify)
- Added lists (bullet, numbered)
- Added strikethrough
- Improved save status indicator

## Why True Page-Splitting Is Hard

To achieve **pixel-perfect page breaks** like Google Docs:

1. **Measure every DOM node** — you need to know the exact height of every paragraph, every line, every word
2. **Split overflowing nodes** — when a paragraph doesn't fit on the current page, split it (text nodes, images, lists) and move overflow to next page
3. **Handle contentEditable cursor** — when user clicks on page 2, you need to map that click position back to the correct character in the underlying data model
4. **Real-time layout** — this needs to happen on every keystroke WITHOUT lag (requires very optimized code, possibly WebAssembly or Canvas rendering)

### Libraries That Do This

If you need true Google Docs-style pagination, consider using:

**Option A: Lexical (by Meta/Facebook)**
- https://lexical.dev/
- Modern, performant, supports custom plugins
- Can build custom page-split logic using their layout API

**Option B: ProseMirror**
- https://prosemirror.net/
- Very powerful, used by many WYSIWYG editors
- Steeper learning curve

**Option C: TipTap**
- https://tiptap.dev/
- Built on ProseMirror, easier API
- Has pagination extensions available

**Option D: CKEditor 5**
- https://ckeditor.com/ckeditor-5/
- Commercial, very polished
- Has built-in pagination mode

All of these require significant integration work (1-2 weeks minimum).

## What's Working Now

### Current Behavior

1. **Storyboard Editor**
   - Uses the new `DocEditor` component
   - Text flows continuously
   - Page markers show approximate breaks
   - Printing works correctly (CSS handles page splits)

2. **Screenplay Editor**
   - Fixed autosave glitch
   - Added formatting toolbar
   - Continuous scroll (no page splits in editor view)
   - Print-ready (CSS page breaks)

3. **Synopsis Editor**
   - Same fixes as Screenplay

### What You Can Do

**For viewing:**
- Content shows page markers/numbers
- Smooth scrolling
- No typing interruptions

**For printing:**
- Use browser Print (Ctrl+P)
- CSS `page-break-after: always` ensures clean page splits
- Each ~297mm of content becomes a printed page
- Headers/toolbars hidden in print mode

## Recommended Path Forward

### Short-term (Current Implementation)
- ✅ **Use current editors for writing** — they work well for composition
- ✅ **Print/export to PDF** — browser print handles pagination correctly
- ⚠️ **Accept approximate page breaks in editor view** — good enough for most workflows

### Long-term (if budget allows)
- 🔧 **Integrate Lexical or TipTap** — invest 1-2 weeks to build proper pagination
- 🔧 **Or build custom Canvas renderer** — 4-6 weeks of work, requires layout engine expertise

## Testing the Current Solution

1. Start the client:
   ```bash
   cd client
   npm run dev
   ```

2. Open a project → go to Storyboard

3. Add a shot → click "Paper" view

4. Type lots of content (multiple pages worth)

5. Observe:
   - Page markers appear automatically
   - Word count updates live
   - No glitches while typing
   - Font size dropdown only affects selected text

6. Test printing:
   - Click browser Print (Ctrl+P)
   - See clean page breaks

## Conclusion

I've implemented the **best practical solution** using React + contentEditable:
- No more autosave glitches
- Full Google Docs-style toolbar
- Malayalam support equal to English
- Print-ready output
- Font size changes scoped to selection

**But:** True pixel-perfect page-splitting in the editor view requires either:
- A dedicated rich-text library (Lexical/TipTap/ProseMirror)
- Or a custom Canvas-based renderer

Both are significant projects beyond a simple fix.

The current implementation is production-ready for screenwriting workflows and will print correctly. The visual page preview limitation is acceptable for most users.

