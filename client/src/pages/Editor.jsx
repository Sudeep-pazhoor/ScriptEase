import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { gsap } from 'gsap';

// Import components
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import SceneManager from '../components/SceneManager';
import ScreenplayEditor from '../components/ScreenplayEditor';
import SynopsisEditor from '../components/SynopsisEditor';
import SidePanel from '../components/SidePanel';
import StoryboardPanel from '../components/StoryboardPanel';
import CatalogPanel from '../components/CatalogPanel';
import SchedulePanel from '../components/SchedulePanel';
import BudgetPanel from '../components/BudgetPanel';
import CastCrewPanel from '../components/CastCrewPanel';
import ReportsPanel from '../components/ReportsPanel';

function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const { theme } = useTheme();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('script');
  const [activeScene, setActiveScene] = useState(0);
  const [sidePanelTab, setSidePanelTab] = useState('scene-info');
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved');
  const autoSaveRef = useRef(null);

  // Load project data
  useEffect(() => {
    if (token && id) {
      loadProject();
    }
  }, [id, token]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/projects/${id}`);
      setProject(response.data);
      
      // Initialize with first scene if none exist
      if (!response.data.scenes || response.data.scenes.length === 0) {
        const newScene = {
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
        };
        setProject(prev => ({ ...prev, scenes: [newScene] }));
      }
    } catch (err) {
      console.error('Error loading project:', err);
      if (err.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto-save functionality
  useEffect(() => {
    if (project && !loading) {
      setAutoSaveStatus('saving');
      
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
      
      autoSaveRef.current = setTimeout(async () => {
        try {
          await axios.put(`http://localhost:5000/api/projects/${id}`, project);
          setAutoSaveStatus('saved');
        } catch (err) {
          setAutoSaveStatus('error');
          console.error('Auto-save failed:', err);
        }
      }, 2000);
    }
    
    return () => {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
    };
  }, [project, id, loading]);

  const updateProject = (updates) => {
    console.log('Updating project with:', updates);
    setProject(prev => {
      const updated = { ...prev, ...updates };
      console.log('New project state:', {
        castMembers: updated.castMembers?.length || 0,
        crewMembers: updated.crewMembers?.length || 0,
        characters: updated.characters?.length || 0,
        locations: updated.locations?.length || 0,
        props: updated.props?.length || 0
      });
      return updated;
    });
  };

  const updateScene = (sceneIndex, updates) => {
    setProject(prev => ({
      ...prev,
      scenes: prev.scenes.map((scene, index) => 
        index === sceneIndex ? { ...scene, ...updates } : scene
      )
    }));
  };

  const addScene = () => {
    const newSceneNumber = project.scenes.length + 1;
    const newScene = {
      sceneNumber: newSceneNumber,
      title: `Scene ${newSceneNumber}`,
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
    
    setProject(prev => ({
      ...prev,
      scenes: [...prev.scenes, newScene]
    }));
    setActiveScene(project.scenes.length);
  };

  const deleteScene = (sceneIndex) => {
    if (project.scenes.length <= 1) return;
    
    setProject(prev => ({
      ...prev,
      scenes: prev.scenes.filter((_, index) => index !== sceneIndex)
    }));
    
    if (activeScene >= sceneIndex && activeScene > 0) {
      setActiveScene(activeScene - 1);
    }
  };

  const exportToPDF = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/projects/${id}/pdf`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${project.title}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export PDF');
    }
  };

  if (loading) {
    return (
      <div className="app-layout">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="app-layout">
        <div className="error-container">
          <h2>Project not found</h2>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout fade-in">
      <Sidebar 
        activeView={activeView}
        setActiveView={setActiveView}
        project={project}
      />
      
      <div className="main-content">
        <TopBar 
          project={project}
          autoSaveStatus={autoSaveStatus}
          onExport={exportToPDF}
          onSave={() => updateProject({})}
        />
        
        <div className={`content-area ${['schedule', 'budget', 'catalog', 'cast-crew', 'reports'].includes(activeView) ? 'full-width' : ''}`}>
          <div className="editor-container">
            {activeView === 'script' && (
              <>
                <div className="editor-toolbar">
                  <SceneManager
                    scenes={project.scenes}
                    activeScene={activeScene}
                    setActiveScene={setActiveScene}
                    onAddScene={addScene}
                    onDeleteScene={deleteScene}
                  />
                </div>
                <div className="editor-main">
                  <ScreenplayEditor
                    scene={project.scenes[activeScene]}
                    onUpdateScene={(updates) => updateScene(activeScene, updates)}
                    formatting={project.formatting}
                    project={project}
                    onUpdateProject={updateProject}
                  />
                </div>
              </>
            )}
            
            {activeView === 'synopsis' && (
              <div className="editor-main">
                <SynopsisEditor
                  project={project}
                  onUpdateProject={updateProject}
                  formatting={project.formatting}
                />
              </div>
            )}
            
            {activeView === 'storyboard' && (
              <StoryboardPanel
                scenes={project.scenes}
                activeScene={activeScene}
                setActiveScene={setActiveScene}
                onUpdateScene={updateScene}
              />
            )}
            
            {activeView === 'catalog' && (
              <CatalogPanel
                project={project}
                onUpdateProject={updateProject}
              />
            )}
            
            {activeView === 'schedule' && (
              <SchedulePanel
                project={project}
                onUpdateProject={updateProject}
              />
            )}
            
            {activeView === 'budget' && (
              <BudgetPanel
                project={project}
                onUpdateProject={updateProject}
              />
            )}
            
            {activeView === 'cast-crew' && (
              <CastCrewPanel
                project={project}
                onUpdateProject={updateProject}
              />
            )}
            
            {activeView === 'reports' && (
              <ReportsPanel
                project={project}
                onUpdateProject={updateProject}
              />
            )}
          </div>
          
          {/* Hide SidePanel for certain views */}
          {!['schedule', 'budget', 'catalog', 'cast-crew', 'reports'].includes(activeView) && (
            <SidePanel
              activeTab={sidePanelTab}
              setActiveTab={setSidePanelTab}
              scene={project.scenes[activeScene]}
              project={project}
              onUpdateScene={(updates) => updateScene(activeScene, updates)}
              onUpdateProject={updateProject}
              activeView={activeView}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default Editor;