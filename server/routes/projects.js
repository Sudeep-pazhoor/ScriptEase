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
    const lineHeight = 5;
    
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
      if (yPosition > pageHeight - 60) {
        doc.addPage();
        yPosition = margin;
      }
      
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('SYNOPSIS', margin, yPosition);
      yPosition += 20;
      
      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      const synopsisLines = doc.splitTextToSize(project.synopsis, 170);
      
      synopsisLines.forEach(line => {
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = margin;
        }
        doc.text(line, margin, yPosition);
        yPosition += lineHeight;
      });
      yPosition += 20;
    }
    
    // Scenes
    if (project.scenes && project.scenes.length > 0) {
      // Add new page for script
      doc.addPage();
      yPosition = margin;
      
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('SCREENPLAY', margin, yPosition);
      yPosition += 30;
      
      project.scenes.forEach((scene, index) => {
        // Check if we need a new page
        if (yPosition > pageHeight - 80) {
          doc.addPage();
          yPosition = margin;
        }
        
        // Scene header
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        const sceneHeader = `${scene.sceneNumber}. ${scene.intExt}. ${scene.location} - ${scene.timeOfDay}`;
        doc.text(sceneHeader, margin, yPosition);
        yPosition += 15;
        
        // Scene description if available
        if (scene.description && scene.description.trim()) {
          doc.setFontSize(10);
          doc.setFont(undefined, 'italic');
          const descLines = doc.splitTextToSize(`[${scene.description}]`, 170);
          descLines.forEach(line => {
            if (yPosition > pageHeight - 20) {
              doc.addPage();
              yPosition = margin;
            }
            doc.text(line, margin, yPosition);
            yPosition += lineHeight;
          });
          yPosition += 10;
        }
        
        // Scene content
        if (scene.content && scene.content.trim()) {
          doc.setFont(undefined, 'normal');
          doc.setFontSize(11);
          
          // Split content into lines and format for screenplay
          const contentLines = scene.content.split('\n');
          
          contentLines.forEach(line => {
            if (yPosition > pageHeight - 20) {
              doc.addPage();
              yPosition = margin;
            }
            
            // Basic screenplay formatting
            if (line.trim()) {
              // Check if line is all caps (likely character name)
              if (line.trim() === line.trim().toUpperCase() && line.trim().length < 30) {
                doc.setFont(undefined, 'bold');
                doc.text(line.trim(), 105, yPosition, { align: 'center' });
                doc.setFont(undefined, 'normal');
              }
              // Check if line starts with parentheses (parenthetical)
              else if (line.trim().startsWith('(') && line.trim().endsWith(')')) {
                doc.text(line.trim(), 80, yPosition);
              }
              // Check if line is a scene heading
              else if (line.trim().match(/^(INT\.|EXT\.)/)) {
                doc.setFont(undefined, 'bold');
                doc.text(line.trim(), margin, yPosition);
                doc.setFont(undefined, 'normal');
              }
              // Regular dialogue or action
              else {
                const wrappedLines = doc.splitTextToSize(line.trim(), 170);
                wrappedLines.forEach(wrappedLine => {
                  if (yPosition > pageHeight - 20) {
                    doc.addPage();
                    yPosition = margin;
                  }
                  doc.text(wrappedLine, margin, yPosition);
                  yPosition += lineHeight;
                });
                yPosition -= lineHeight; // Adjust for the extra increment
              }
            }
            yPosition += lineHeight;
          });
          
          yPosition += 15; // Space between scenes
        }
        
        // Add scene separator
        if (index < project.scenes.length - 1) {
          if (yPosition > pageHeight - 30) {
            doc.addPage();
            yPosition = margin;
          }
          doc.setDrawColor(200, 200, 200);
          doc.line(margin, yPosition, 190, yPosition);
          yPosition += 20;
        }
      });
    }
    
    // Add page numbers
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