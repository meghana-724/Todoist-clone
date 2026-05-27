import React, { useState, useEffect } from 'react';
import { databaseService } from './lib/database';
import InboxView from './views/InboxView';
import TodayView from './views/TodayView';
import UpcomingView from './views/UpcomingView';
import FiltersLabelsView from './views/FiltersLabelsView';
import ReportingView from './views/ReportingView';
import TaskItem from './components/TaskItem';

// Components
import TaskModal from './components/TaskModal';
import ProjectModal from './components/ProjectModal';
import SupabaseConfigModal from './components/SupabaseConfigModal';
import ProfileDropdown from './components/ProfileDropdown';
import CommandPalette from './components/CommandPalette';
import SettingsModal from './components/SettingsModal';
import TeamModal from './components/TeamModal';
import AuthView from './views/AuthView';

// Icons
import {
  Menu,
  Plus,
  Search,
  Inbox,
  Calendar,
  Grid,
  TrendingUp,
  Hash,
  Database,
  Bell,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LogOut,
  FolderPlus
} from 'lucide-react';

export default function App() {
  // DB States
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [labels, setLabels] = useState([]);
  const [labelRelations, setLabelRelations] = useState([]);
  const [dbMode, setDbMode] = useState('local');
  const [loading, setLoading] = useState(true);

  // Navigation / Collapses
  const [activeView, setActiveView] = useState('today'); // 'inbox', 'today', 'upcoming', 'filters-labels', 'reporting', 'project-<id>'
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [projectsExpanded, setProjectsExpanded] = useState(true);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Modals Open State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [selectedTaskForEdit, setSelectedTaskForEdit] = useState(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  // Quick Task default triggers
  const [modalDefaultDate, setModalDefaultDate] = useState(null);
  const [modalDefaultProject, setModalDefaultProject] = useState(null);

  // Auth & Session States
  const [user, setUser] = useState(null);
  const [profileName, setProfileName] = useState('Meghana');

  // Interactive Overlays State
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);

  // Global Keyboard Shortcuts (Ctrl+K and Sequential keys)
  useEffect(() => {
    const handleGlobalShortcuts = (e) => {
      // Ctrl+K to open Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, []);

  useEffect(() => {
    let lastKey = '';
    const handleSequentialKeys = (e) => {
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key.toLowerCase();
      
      if (lastKey === 'g') {
        if (key === 't') {
          e.preventDefault();
          setActiveView('today');
        } else if (key === 'i') {
          e.preventDefault();
          setActiveView('inbox');
        } else if (key === 'u') {
          e.preventDefault();
          setActiveView('upcoming');
        } else if (key === 'v') {
          e.preventDefault();
          setActiveView('filters-labels');
        } else if (key === 'a') {
          e.preventDefault();
          setActiveView('reporting');
        }
        lastKey = '';
      } else if (key === 'g') {
        lastKey = 'g';
        setTimeout(() => { lastKey = ''; }, 1000);
      } else if (key === 'o') {
        lastKey = 'o';
        setTimeout(() => { lastKey = ''; }, 1000);
      } else if (lastKey === 'o') {
        if (key === 's') {
          e.preventDefault();
          setSettingsModalOpen(true);
        } else if (key === 'p') {
          e.preventDefault();
          setProfileDropdownOpen(true);
        }
        lastKey = '';
      }
    };
    window.addEventListener('keydown', handleSequentialKeys);
    return () => window.removeEventListener('keydown', handleSequentialKeys);
  }, []);

  // Fetch Session on Mount
  useEffect(() => {
    const initAuth = async () => {
      const currentUser = await databaseService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setProfileName(currentUser.email ? currentUser.email.split('@')[0] : 'Meghana');
      }
    };
    initAuth();
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setProfileName(authenticatedUser.email ? authenticatedUser.email.split('@')[0] : 'Meghana');
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await databaseService.signOut();
      setUser(null);
    }
  };

  // Fetch Data from DB
  const fetchData = async () => {
    try {
      setLoading(true);
      const projData = await databaseService.getProjects();
      const labelData = await databaseService.getLabels();
      const { tasks: taskData, labelRelations: relData } = await databaseService.getTasks();
      
      setProjects(projData);
      setLabels(labelData);
      setTasks(taskData);
      setLabelRelations(relData);
      setDbMode(databaseService.getDbMode());
    } catch (e) {
      console.error('Error fetching database:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Task Operations
  const handleToggleComplete = async (taskId, isCompleted) => {
    try {
      await databaseService.updateTask(taskId, { is_completed: isCompleted });
      // Update local state instantly
      setTasks(prev => 
        prev.map(t => t.id === taskId 
          ? { ...t, is_completed: isCompleted, completed_at: isCompleted ? new Date().toISOString() : null } 
          : t
        )
      );
    } catch (e) {
      alert('Error updating task: ' + e.message);
    }
  };

  const handleSaveTask = async (taskFields) => {
    try {
      if (selectedTaskForEdit) {
        // Edit Task
        const updated = await databaseService.updateTask(
          selectedTaskForEdit.id, 
          {
            title: taskFields.title,
            description: taskFields.description,
            priority: taskFields.priority,
            due_date: taskFields.due_date,
            project_id: taskFields.project_id,
          },
          taskFields.labelIds
        );
        // Refresh
        fetchData();
      } else {
        // Create Task
        await databaseService.createTask(taskFields);
        fetchData();
      }
    } catch (e) {
      alert('Error saving task: ' + e.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await databaseService.deleteTask(taskId);
        setTasks(prev => prev.filter(t => t.id !== taskId));
      } catch (e) {
        alert('Error deleting task: ' + e.message);
      }
    }
  };

  const handleClearHistory = async () => {
    if (confirm('Are you sure you want to permanently delete all completed tasks from history?')) {
      try {
        await databaseService.clearHistory();
        setTasks(prev => prev.filter(t => !t.is_completed));
      } catch (e) {
        alert('Error clearing history: ' + e.message);
      }
    }
  };

  const handleOpenAddTask = (defaultDate = null, defaultProjectId = null) => {
    setSelectedTaskForEdit(null);
    setModalDefaultDate(defaultDate);
    setModalDefaultProject(defaultProjectId);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    // Collect associated label IDs
    const associatedLabelIds = labelRelations
      .filter(r => r.task_id === task.id)
      .map(r => r.label_id);
    setSelectedTaskForEdit({ ...task, labelIds: associatedLabelIds });
    setTaskModalOpen(true);
  };

  // Project Operations
  const handleCreateProject = async (name, color) => {
    try {
      const newProj = await databaseService.createProject(name, color);
      setProjects(prev => [...prev, newProj]);
      setActiveView(`project-${newProj.id}`);
    } catch (e) {
      alert('Error creating project: ' + e.message);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (confirm('Are you sure you want to delete this project? Tasks in this project will be moved to Inbox.')) {
      try {
        await databaseService.deleteProject(projectId);
        setProjects(prev => prev.filter(p => p.id !== projectId));
        if (activeView === `project-${projectId}`) {
          setActiveView('today');
        }
        fetchData(); // reload tasks relationships
      } catch (e) {
        alert('Error deleting project: ' + e.message);
      }
    }
  };

  // Label Operations
  const handleCreateLabel = async (name, color) => {
    try {
      const newLabel = await databaseService.createLabel(name, color);
      setLabels(prev => [...prev, newLabel]);
    } catch (e) {
      alert('Error creating label: ' + e.message);
    }
  };

  const handleDeleteLabel = async (labelId) => {
    if (confirm('Are you sure you want to delete this label?')) {
      try {
        await databaseService.deleteLabel(labelId);
        setLabels(prev => prev.filter(l => l.id !== labelId));
        fetchData();
      } catch (e) {
        alert('Error deleting label: ' + e.message);
      }
    }
  };

  // Counts for Sidebar indicators
  const getInboxCount = () => tasks.filter(t => !t.project_id && !t.is_completed).length;
  const getTodayCount = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    return tasks.filter(t => t.due_date === todayStr && !t.is_completed).length;
  };
  const getProjectTaskCount = (projId) => tasks.filter(t => t.project_id === projId && !t.is_completed).length;

  // Filter tasks based on project view
  const getProjectViewTasks = (projId) => tasks.filter(t => t.project_id === projId && !t.is_completed);

  // Search Results Tasks Filtering
  const getSearchResults = () => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return tasks.filter(t => 
      !t.is_completed && 
      (t.title.toLowerCase().includes(query) || (t.description && t.description.toLowerCase().includes(query)))
    );
  };

  const searchResults = getSearchResults();

  if (!user) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden text-gray-800 text-[14px]">
      
      {/* 1. Sidebar Panel */}
      <aside 
        className={`bg-todoist-bg border-r border-gray-150 flex flex-col transition-all duration-300 z-30 ${
          sidebarOpen ? 'w-64 opacity-100' : 'w-0 -translate-x-full opacity-0 absolute md:static'
        }`}
      >
        {/* User profile details header */}
        <div className="p-4 flex items-center justify-between border-b border-gray-200/50 relative">
          <div 
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center space-x-2.5 cursor-pointer hover:bg-todoist-hover p-1.5 rounded transition w-full"
          >
            <div className="w-6.5 h-6.5 rounded-full bg-red-100 flex items-center justify-center font-bold text-xs text-todoist-red">
              M
            </div>
            <div className="flex items-center text-sm font-semibold text-gray-700 truncate">
              <span>{profileName}</span>
              <ChevronDown className="w-3.5 h-3.5 ml-1 text-gray-400" />
            </div>
          </div>
          
          <button className="text-gray-400 hover:text-gray-600 p-1.5 rounded transition">
            <Bell className="w-4 h-4" />
          </button>

          <ProfileDropdown
            isOpen={profileDropdownOpen}
            onClose={() => setProfileDropdownOpen(false)}
            onOpenSettings={() => setSettingsModalOpen(true)}
            onOpenTeamModal={() => setTeamModalOpen(true)}
            onOpenReporting={() => setActiveView('reporting')}
            onLogout={handleLogout}
            tasks={tasks}
          />
        </div>

        {/* Navigation Sidebar List */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5">
          {/* Quick Add task trigger button */}
          <button
            onClick={() => handleOpenAddTask(null, null)}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-todoist-red hover:bg-red-50 rounded transition font-semibold text-left mb-2"
          >
            <span className="w-5 h-5 rounded-full bg-todoist-red flex items-center justify-center text-white">
              <Plus className="w-4.5 h-4.5" />
            </span>
            <span>Add task</span>
          </button>

          {/* Standard Navigation */}
          <div className="space-y-0.5">
            {/* Search (Focus query input) */}
            <div 
              onClick={() => setCommandPaletteOpen(true)}
              className="relative px-3 py-1.5 flex items-center text-gray-500 hover:bg-todoist-hover rounded transition cursor-pointer"
            >
              <Search className="w-4 h-4 mr-2.5 flex-shrink-0" />
              <span className="text-xs text-gray-400 font-medium select-none">Search</span>
              <span className="text-[10px] bg-gray-250 border border-gray-300 text-gray-400 px-1 py-0.5 rounded font-bold absolute right-3">
                Ctrl K
              </span>
            </div>

            {/* Inbox */}
            <button
              onClick={() => { setActiveView('inbox'); setSearchQuery(''); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded transition font-medium ${
                activeView === 'inbox' && !searchQuery ? 'bg-orange-100/50 text-todoist-red font-semibold' : 'text-gray-700 hover:bg-todoist-hover'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Inbox className={`w-4.5 h-4.5 ${activeView === 'inbox' && !searchQuery ? 'text-todoist-red' : 'text-gray-500'}`} />
                <span>Inbox</span>
              </div>
              {getInboxCount() > 0 && (
                <span className="text-[11px] text-gray-500 font-semibold px-1">{getInboxCount()}</span>
              )}
            </button>

            {/* Today */}
            <button
              onClick={() => { setActiveView('today'); setSearchQuery(''); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded transition font-medium ${
                activeView === 'today' && !searchQuery ? 'bg-orange-100/50 text-todoist-red font-semibold' : 'text-gray-700 hover:bg-todoist-hover'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Calendar className={`w-4.5 h-4.5 ${activeView === 'today' && !searchQuery ? 'text-todoist-red' : 'text-gray-500'}`} />
                <span>Today</span>
              </div>
              {getTodayCount() > 0 && (
                <span className="text-[11px] text-todoist-red font-bold px-1">{getTodayCount()}</span>
              )}
            </button>

            {/* Upcoming */}
            <button
              onClick={() => { setActiveView('upcoming'); setSearchQuery(''); }}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded transition font-medium ${
                activeView === 'upcoming' && !searchQuery ? 'bg-orange-100/50 text-todoist-red font-semibold' : 'text-gray-700 hover:bg-todoist-hover'
              }`}
            >
              <Grid className="w-4.5 h-4.5 text-gray-500" />
              <span>Upcoming</span>
            </button>

            {/* Filters & Labels */}
            <button
              onClick={() => { setActiveView('filters-labels'); setSearchQuery(''); }}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded transition font-medium ${
                activeView === 'filters-labels' && !searchQuery ? 'bg-orange-100/50 text-todoist-red font-semibold' : 'text-gray-700 hover:bg-todoist-hover'
              }`}
            >
              <Grid className="w-4.5 h-4.5 text-gray-500" />
              <span>Filters & Labels</span>
            </button>

            {/* Reporting */}
            <button
              onClick={() => { setActiveView('reporting'); setSearchQuery(''); }}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded transition font-medium ${
                activeView === 'reporting' && !searchQuery ? 'bg-orange-100/50 text-todoist-red font-semibold' : 'text-gray-700 hover:bg-todoist-hover'
              }`}
            >
              <TrendingUp className="w-4.5 h-4.5 text-gray-500" />
              <span>Reporting</span>
            </button>
          </div>

          {/* Projects Collapsible List */}
          <div>
            <div className="flex items-center justify-between px-3 text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              <button 
                onClick={() => setProjectsExpanded(!projectsExpanded)}
                className="flex items-center space-x-1 text-left text-gray-400 hover:text-gray-700 transition"
              >
                {projectsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <span>My Projects</span>
              </button>
              <button 
                onClick={() => setProjectModalOpen(true)}
                className="text-gray-400 hover:text-todoist-red transition"
                title="Add Project"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            {projectsExpanded && (
              <div className="space-y-0.5 mt-1 pl-1">
                {projects.map((proj) => {
                  const isActive = activeView === `project-${proj.id}` && !searchQuery;
                  return (
                    <div 
                      key={proj.id}
                      className={`group w-full flex items-center justify-between rounded transition text-sm font-medium ${
                        isActive ? 'bg-orange-100/50 text-todoist-red font-semibold' : 'text-gray-700 hover:bg-todoist-hover'
                      }`}
                    >
                      <button
                        onClick={() => { setActiveView(`project-${proj.id}`); setSearchQuery(''); }}
                        className="flex-1 flex items-center space-x-2 px-3 py-2 text-left"
                      >
                        <Hash className="w-4 h-4 flex-shrink-0" style={{ color: proj.color }} />
                        <span className="truncate max-w-[120px]">{proj.name}</span>
                      </button>
                      <div className="flex items-center space-x-1.5 pr-2">
                        {getProjectTaskCount(proj.id) > 0 && (
                          <span className="text-[10px] text-gray-400 font-semibold">{getProjectTaskCount(proj.id)}</span>
                        )}
                        {/* Project Actions */}
                        <button
                          onClick={() => handleDeleteProject(proj.id)}
                          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-0.5 transition"
                          title="Delete Project"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Sidebar Footer Details */}
        <div className="p-3 bg-gray-50 border-t border-gray-200/60 text-xs text-gray-500 font-semibold space-y-1.5">
          <button 
            onClick={() => setDbModalOpen(true)}
            className="w-full flex items-center justify-between p-1.5 hover:bg-todoist-darkHover rounded transition"
          >
            <div className="flex items-center space-x-2">
              <Database className={`w-3.5 h-3.5 ${dbMode === 'supabase' ? 'text-green-600' : 'text-orange-500'}`} />
              <span>DB Connection</span>
            </div>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
              dbMode === 'supabase' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
            }`}>
              {dbMode}
            </span>
          </button>
        </div>
      </aside>

      {/* 2. Main Page Layout Wrapper */}
      <div className="flex-1 flex flex-col h-full bg-white overflow-hidden relative">
        {/* Top Header bar */}
        <header className="h-12 border-b border-gray-150 flex items-center justify-between px-4 bg-white flex-shrink-0">
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Database Mode top badge details */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setDbModalOpen(true)}
              className={`flex items-center space-x-1.5 px-3 py-1 border rounded-full text-xs font-semibold shadow-sm transition ${
                dbMode === 'supabase'
                  ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
                  : 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>{dbMode === 'supabase' ? 'Supabase Syncing' : 'LocalStorage Mode'}</span>
            </button>
          </div>
        </header>

        {/* 3. Main views rendering or Search View rendering */}
        <main className="flex-1 overflow-y-auto bg-white">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-todoist-red" />
            </div>
          ) : searchQuery.trim() ? (
            /* Search View Layout */
            <div className="max-w-[800px] mx-auto px-4 py-8">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Search Results</h1>
              <p className="text-xs text-gray-500 font-medium mb-6">
                Showing matching active tasks for "{searchQuery}"
              </p>

              {searchResults.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <Search className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                  <p className="text-sm font-semibold">No tasks match your search</p>
                  <p className="text-xs mt-0.5">Try searching for different keywords.</p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {searchResults.map(task => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      projects={projects}
                      labels={labels}
                      labelRelations={labelRelations}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleOpenEditTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Render Router Views */
            <>
              {activeView === 'inbox' && (
                <InboxView
                  tasks={tasks}
                  projects={projects}
                  labels={labels}
                  labelRelations={labelRelations}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={handleOpenEditTask}
                  onDeleteTask={handleDeleteTask}
                  onOpenAddTask={handleOpenAddTask}
                />
              )}
              {activeView === 'today' && (
                <TodayView
                  tasks={tasks}
                  projects={projects}
                  labels={labels}
                  labelRelations={labelRelations}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={handleOpenEditTask}
                  onDeleteTask={handleDeleteTask}
                  onOpenAddTask={handleOpenAddTask}
                />
              )}
              {activeView === 'upcoming' && (
                <UpcomingView
                  tasks={tasks}
                  projects={projects}
                  labels={labels}
                  labelRelations={labelRelations}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={handleOpenEditTask}
                  onDeleteTask={handleDeleteTask}
                  onOpenAddTask={handleOpenAddTask}
                />
              )}
              {activeView === 'filters-labels' && (
                <FiltersLabelsView
                  tasks={tasks}
                  projects={projects}
                  labels={labels}
                  labelRelations={labelRelations}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={handleOpenEditTask}
                  onDeleteTask={handleDeleteTask}
                  onCreateLabel={handleCreateLabel}
                  onDeleteLabel={handleDeleteLabel}
                />
              )}
              {activeView === 'reporting' && (
                <ReportingView
                  tasks={tasks}
                  projects={projects}
                  onClearHistory={handleClearHistory}
                />
              )}
              {activeView.startsWith('project-') && (
                /* Specific Project View Rendering */
                <div className="max-w-[800px] mx-auto px-4 py-8">
                  {(() => {
                    const currentProjId = activeView.replace('project-', '');
                    const currentProj = projects.find(p => p.id === currentProjId);
                    const projTasks = getProjectViewTasks(currentProjId);

                    if (!currentProj) {
                      return <p className="text-gray-500">Project not found.</p>;
                    }

                    return (
                      <>
                        <div className="flex justify-between items-center mb-6">
                          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Hash className="w-6 h-6" style={{ color: currentProj.color }} />
                            {currentProj.name}
                          </h1>
                        </div>

                        {projTasks.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                            <Hash className="w-16 h-16 text-gray-200 mb-2" />
                            <h3 className="text-base font-semibold text-gray-800">No tasks in this project</h3>
                            <p className="text-sm text-gray-400 mt-1 max-w-xs">
                              Add some items to get started or edit tasks from other locations to move them here.
                            </p>
                            <button
                              onClick={() => handleOpenAddTask(null, currentProjId)}
                              className="mt-6 flex items-center gap-1.5 px-4 py-2 bg-todoist-red hover:bg-todoist-darkRed text-white text-sm font-semibold rounded-md transition shadow-sm"
                            >
                              <Plus className="w-4 h-4" />
                              Add task
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {projTasks.map(task => (
                              <TaskItem
                                key={task.id}
                                task={task}
                                projects={projects}
                                labels={labels}
                                labelRelations={labelRelations}
                                onToggleComplete={handleToggleComplete}
                                onEdit={handleOpenEditTask}
                                onDelete={handleDeleteTask}
                              />
                            ))}

                            {/* Quick add trigger at the end */}
                            <button
                              onClick={() => handleOpenAddTask(null, currentProjId)}
                              className="w-full flex items-center space-x-2 py-2.5 px-2 text-gray-400 hover:text-todoist-red transition duration-150 text-sm group"
                            >
                              <span className="w-5 h-5 rounded-full border border-transparent group-hover:border-todoist-red group-hover:bg-red-50 flex items-center justify-center">
                                <Plus className="w-4 h-4 text-todoist-red" />
                              </span>
                              <span className="font-medium">Add task</span>
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* 4. Overlay Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        task={selectedTaskForEdit}
        projects={projects}
        labels={labels}
        defaultDate={modalDefaultDate}
        defaultProjectId={modalDefaultProject}
      />

      <ProjectModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onCreateProject={handleCreateProject}
      />

      <SupabaseConfigModal
        isOpen={dbModalOpen}
        onClose={() => setDbModalOpen(false)}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        currentUser={user}
        onUpdateUsername={(name) => setProfileName(name)}
        onOpenTeamModal={() => setTeamModalOpen(true)}
      />

      <TeamModal
        isOpen={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
      />

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={(viewId) => {
          if (viewId.startsWith('task-')) {
            const taskId = viewId.replace('task-', '');
            const targetTask = tasks.find(t => t.id === taskId);
            if (targetTask) {
              handleOpenEditTask(targetTask);
            }
          } else {
            setActiveView(viewId);
          }
        }}
        tasks={tasks}
      />
    </div>
  );
}
