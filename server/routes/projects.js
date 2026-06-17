const express = require('express');
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const jsPDF = require('jspdf');
const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const projectData = {
      ...req.body,
      userId: req.user.id,
      scenes: [{
        sceneNumber: 1,
        title: 'Scene 1',
        location: '',
        timeOfDay: 'DAY',
        intExt: 'INT',
        description: '',
        content: '',
        duration: '00:00',
        pages: '1/8',
        status: 'draft',
        notes: '',
        storyboard: [],
        characters: [],
        props: []
      }],
      characters: [],
      locations: [],
      props: [],
      castMembers: [],
      crewMembers: [],
      formatting: {
        fontFamily: 'Courier New',
        fontSize: 12,
        lineSpacing: 1.0,
        margins: {
          top: 1,
          bottom: 1,
          left: 1.5,
          right: 1
        }
      },
      collaborators: [],
      status: 'development',
      version: '1.0',
      tags: []
    };
    
    const project = new Project(projectData);
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    console.log('Updating project:', req.params.id);
    console.log('Cast members:', req.body.castMembers?.length || 0);
    console.log('Crew members:', req.body.crewMembers?.length || 0);
    console.log('Characters:', req.body.characters?.length || 0);
    console.log('Locations:', req.body.locations?.length || 0);
    console.log('Props:', req.body.props?.length || 0);
    
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error('Project update error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Scene management routes
router.post('/:id/scenes', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const newScene = {
      sceneNumber: project.scenes.length + 1,
      title: `Scene ${project.scenes.length + 1}`,
      location: '',
      timeOfDay: 'DAY',
      intExt: 'INT',
      description: '',
      content: '',
      duration: '00:00',
      pages: '1/8',
      status: 'draft',
      notes: '',
      storyboard: [],
      characters: [],
      props: []
    };
    
    project.scenes.push(newScene);
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/scenes/:sceneIndex', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const sceneIndex = parseInt(req.params.sceneIndex);
    if (sceneIndex >= 0 && sceneIndex < project.scenes.length) {
      project.scenes[sceneIndex] = { ...project.scenes[sceneIndex], ...req.body };
      await project.save();
      res.json(project);
    } else {
      res.status(400).json({ message: 'Invalid scene index' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id/scenes/:sceneIndex', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const sceneIndex = parseInt(req.params.sceneIndex);
    if (sceneIndex >= 0 && sceneIndex < project.scenes.length && project.scenes.length > 1) {
      project.scenes.splice(sceneIndex, 1);
      // Renumber remaining scenes
      project.scenes.forEach((scene, index) => {
        scene.sceneNumber = index + 1;
        if (!scene.title || scene.title.startsWith('Scene ')) {
          scene.title = `Scene ${index + 1}`;
        }
      });
      await project.save();
      res.json(project);
    } else {
      res.status(400).json({ message: 'Cannot delete scene' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Export routes
// A simple function to parse paragraph blocks and their text/classes from HTML
function parseHTMLBlocks(html) {
  if (!html) return [];
  const blocks = [];
  
  // Clean first: if it has page structures, extract nodes from inside page-content-area
  const pageRegex = /<div\b[^>]*?class=["'][^"']*?page-content-area[^"']*?["'][^>]*?>([\s\S]*?)<\/div>/gi;
  let pageMatch;
  let extractedHtml = '';
  
  while ((pageMatch = pageRegex.exec(html)) !== null) {
    extractedHtml += pageMatch[1];
  }
  
  const sourceHtml = extractedHtml || html;
  
  // Match elements like <p class="..." ...>...</p> or <div>...</div> or <h1 ...>...</h1> or <li>...</li> or <blockquote ...>...</blockquote>
  const regex = /<(p|div|h1|h2|h3|blockquote|li)\b([^>]*?)>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = regex.exec(sourceHtml)) !== null) {
    const tag = match[1].toLowerCase();
    const attrs = match[2];
    let content = match[3];
    
    // Extract class attribute
    const classMatch = attrs.match(/class=["']([^"']*)["']/i);
    const className = classMatch ? classMatch[1] : '';
    
    // Clean content: replace <br> with newlines, strip other HTML tags
    content = content.replace(/<br\s*\/?>/gi, '\n');
    content = content.replace(/<[^>]*>/g, ''); // strip all other tags
    
    // Decode HTML entities
    content = content
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
      
    blocks.push({
      tag,
      className,
      text: content.trim()
    });
  }
  
  // Fallback if no blocks matched
  if (blocks.length === 0 && html.trim()) {
    const cleanText = html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<p\b[^>]*>/gi, '')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
      
    cleanText.split('\n').forEach(line => {
      if (line.trim()) {
        let className = 'action';
        if (line.trim() === line.trim().toUpperCase() && line.trim().length < 30) {
          className = 'character';
        } else if (line.trim().match(/^(INT\.|EXT\.)/i)) {
          className = 'scene-heading';
        }
        
        blocks.push({
          tag: 'p',
          className,
          text: line.trim()
        });
      }
    });
  }
  
  return blocks;
}

router.get('/:id/export/pdf', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const doc = new jsPDF();
    let yPosition = 20;
    const pageHeight = 280;
    const margin = 20;
    const lineHeight = 6;
    
    // Title page
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text(project.title, 105, yPosition, { align: 'center' });
    yPosition += 30;
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'normal');
    doc.text(`Genre: ${project.genre}`, 105, yPosition, { align: 'center' });
    yPosition += 10;
    doc.text(`Language: ${project.language}`, 105, yPosition, { align: 'center' });
    yPosition += 10;
    if (project.version) {
      doc.text(`Version: ${project.version}`, 105, yPosition, { align: 'center' });
      yPosition += 10;
    }
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, yPosition, { align: 'center' });
    yPosition += 40;
    
    // Synopsis
    if (project.synopsis && project.synopsis.trim()) {
      doc.addPage();
      yPosition = margin;
      
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('SYNOPSIS', margin, yPosition);
      yPosition += 15;
      
      const synopsisBlocks = parseHTMLBlocks(project.synopsis);
      
      synopsisBlocks.forEach(block => {
        let fontSize = 11;
        let isBold = false;
        let isItalic = false;
        let leftMargin = margin;
        let textWidth = 170;
        
        if (block.tag === 'h1') {
          fontSize = 16;
          isBold = true;
          yPosition += 5;
        } else if (block.tag === 'h2') {
          fontSize = 14;
          isBold = true;
          yPosition += 4;
        } else if (block.tag === 'h3') {
          fontSize = 12;
          isBold = true;
          yPosition += 3;
        } else if (block.tag === 'blockquote') {
          fontSize = 11;
          isItalic = true;
          leftMargin = margin + 15;
          textWidth = 140;
        } else if (block.tag === 'li') {
          fontSize = 11;
          leftMargin = margin + 10;
          textWidth = 160;
        }
        
        doc.setFontSize(fontSize);
        doc.setFont('Courier', isBold ? 'bold' : (isItalic ? 'italic' : 'normal'));
        
        const prefix = block.tag === 'li' ? '• ' : '';
        const lines = doc.splitTextToSize(prefix + block.text, textWidth);
        
        lines.forEach(line => {
          if (yPosition > pageHeight - 15) {
            doc.addPage();
            yPosition = margin;
          }
          doc.text(line, leftMargin, yPosition);
          yPosition += lineHeight;
        });
        
        yPosition += 4;
      });
    }
    
    // Scenes
    if (project.scenes && project.scenes.length > 0) {
      doc.addPage();
      yPosition = margin;
      
      doc.setFontSize(16);
      doc.setFont('Courier', 'bold');
      doc.text('SCREENPLAY', margin, yPosition);
      yPosition += 20;
      
      project.scenes.forEach((scene, index) => {
        if (yPosition > pageHeight - 40) {
          doc.addPage();
          yPosition = margin;
        }
        
        doc.setFontSize(12);
        doc.setFont('Courier', 'bold');
        const sceneHeader = `${scene.sceneNumber}. ${scene.intExt || 'INT'}. ${scene.location || 'LOCATION'} - ${scene.timeOfDay || 'DAY'}`;
        doc.text(sceneHeader.toUpperCase(), margin, yPosition);
        yPosition += 10;
        
        if (scene.description && scene.description.trim()) {
          doc.setFontSize(10);
          doc.setFont('Courier', 'italic');
          const descLines = doc.splitTextToSize(`[${scene.description}]`, 170);
          descLines.forEach(line => {
            if (yPosition > pageHeight - 15) {
              doc.addPage();
              yPosition = margin;
            }
            doc.text(line, margin, yPosition);
            yPosition += lineHeight;
          });
          yPosition += 5;
        }
        
        if (scene.content && scene.content.trim()) {
          const screenplayBlocks = parseHTMLBlocks(scene.content);
          
          screenplayBlocks.forEach(block => {
            let leftMargin = margin;
            let textWidth = 170;
            let align = 'left';
            let isBold = false;
            let isItalic = false;
            let blockType = 'action';
            
            if (block.className.includes('scene-heading')) {
              blockType = 'scene-heading';
              isBold = true;
            } else if (block.className.includes('character')) {
              blockType = 'character';
              leftMargin = 95;
              textWidth = 100;
            } else if (block.className.includes('dialogue')) {
              blockType = 'dialogue';
              leftMargin = 68;
              textWidth = 74;
            } else if (block.className.includes('parenthetical')) {
              blockType = 'parenthetical';
              leftMargin = 80;
              textWidth = 50;
              isItalic = true;
            } else if (block.className.includes('transition')) {
              blockType = 'transition';
              leftMargin = 130;
              textWidth = 60;
              align = 'right';
            }
            
            doc.setFontSize(12);
            doc.setFont('Courier', isBold ? 'bold' : (isItalic ? 'italic' : 'normal'));
            
            let text = block.text;
            if (blockType === 'character' || blockType === 'transition' || blockType === 'scene-heading') {
              text = text.toUpperCase();
            }
            
            const lines = doc.splitTextToSize(text, textWidth);
            lines.forEach(line => {
              if (yPosition > pageHeight - 15) {
                doc.addPage();
                yPosition = margin;
              }
              
              if (align === 'right') {
                doc.text(line, 190, yPosition, { align: 'right' });
              } else {
                doc.text(line, leftMargin, yPosition);
              }
              yPosition += lineHeight;
            });
            
            if (blockType === 'character') {
              yPosition += 1;
            } else if (blockType === 'parenthetical') {
              yPosition += 1;
            } else if (blockType === 'dialogue') {
              yPosition += 4;
            } else {
              yPosition += 4;
            }
          });
          
          yPosition += 10;
        }
        
        if (index < project.scenes.length - 1) {
          if (yPosition > pageHeight - 20) {
            doc.addPage();
            yPosition = margin;
          }
          doc.setDrawColor(220, 220, 220);
          doc.line(margin, yPosition, 190, yPosition);
          yPosition += 10;
        }
      });
    }
    
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.text(`${i}`, 105, 290, { align: 'center' });
    }
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${project.title}.pdf"`);
    res.send(doc.output());
  } catch (err) {
    console.error('PDF Export Error:', err);
    res.status(500).json({ message: 'Error generating PDF' });
  }
});

router.get('/:id/export/txt', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    let content = `${project.title}\n`;
    content += `Genre: ${project.genre}\n`;
    content += `Language: ${project.language}\n\n`;
    
    if (project.synopsis) {
      content += `SYNOPSIS\n\n${project.synopsis}\n\n`;
    }
    
    content += `SCREENPLAY\n\n`;
    
    if (project.scenes && project.scenes.length > 0) {
      project.scenes.forEach(scene => {
        content += `${scene.sceneNumber}. ${scene.intExt}. ${scene.location} - ${scene.timeOfDay}\n\n`;
        if (scene.content) {
          content += `${scene.content}\n\n`;
        }
        content += `---\n\n`;
      });
    }
    
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${project.title}.txt"`);
    res.send(content);
  } catch (err) {
    res.status(500).json({ message: 'Error generating TXT' });
  }
});

router.get('/:id/export/fountain', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    let content = `Title: ${project.title}\n`;
    content += `Genre: ${project.genre}\n`;
    content += `Language: ${project.language}\n\n`;
    
    if (project.scenes && project.scenes.length > 0) {
      project.scenes.forEach(scene => {
        content += `${scene.intExt}. ${scene.location} - ${scene.timeOfDay}\n\n`;
        if (scene.content) {
          content += `${scene.content}\n\n`;
        }
      });
    }
    
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${project.title}.fountain"`);
    res.send(content);
  } catch (err) {
    res.status(500).json({ message: 'Error generating Fountain' });
  }
});

router.get('/:id/export/docx', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // For now, return as text - would need docx library for proper DOCX
    let content = `${project.title}\n`;
    content += `Genre: ${project.genre}\n`;
    content += `Language: ${project.language}\n\n`;
    
    if (project.synopsis) {
      content += `SYNOPSIS\n\n${project.synopsis}\n\n`;
    }
    
    if (project.scenes && project.scenes.length > 0) {
      project.scenes.forEach(scene => {
        content += `${scene.sceneNumber}. ${scene.intExt}. ${scene.location} - ${scene.timeOfDay}\n\n`;
        if (scene.content) {
          content += `${scene.content}\n\n`;
        }
      });
    }
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${project.title}.docx"`);
    res.send(content);
  } catch (err) {
    res.status(500).json({ message: 'Error generating DOCX' });
  }
});

// Share project
router.post('/:id/share', async (req, res) => {
  try {
    const { email, access } = req.body;
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Add collaborator (in a real app, you'd find the user by email)
    const collaborator = {
      email: email,
      role: access,
      permissions: {
        canEdit: access === 'editor',
        canComment: true,
        canExport: access === 'editor'
      }
    };
    
    project.collaborators = project.collaborators || [];
    project.collaborators.push(collaborator);
    await project.save();
    
    res.json({ message: 'Project shared successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error sharing project' });
  }
});

// Legacy PDF route for backward compatibility
router.get('/:id/pdf', async (req, res) => {
  return res.redirect(`/api/projects/${req.params.id}/export/pdf`);
});

module.exports = router;