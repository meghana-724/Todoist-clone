import { createClient } from '@supabase/supabase-js';

// Retrieve credentials from environment or localStorage
const getSavedCredentials = () => {
  const localUrl = localStorage.getItem('TODOIST_SUPABASE_URL') || import.meta.env.VITE_SUPABASE_URL || '';
  const localKey = localStorage.getItem('TODOIST_SUPABASE_ANON_KEY') || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return { url: localUrl, key: localKey };
};

let { url: supabaseUrl, key: supabaseKey } = getSavedCredentials();
let supabase = null;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
  }
}

// Initial mock data to seed localStorage so the app looks complete immediately
const INITIAL_PROJECTS = [
  { id: 'p1', name: 'Getting Started 👋', color: '#db4c3f', created_at: new Date().toISOString() },
  { id: 'p2', name: 'Personal 🏠', color: '#3f9bdb', created_at: new Date().toISOString() },
  { id: 'p3', name: 'Work 💼', color: '#3fdb7f', created_at: new Date().toISOString() },
];

const INITIAL_LABELS = [
  { id: 'l1', name: 'Assigned to me', color: '#777777', created_at: new Date().toISOString() },
  { id: 'l2', name: 'Priority 1', color: '#db4c3f', created_at: new Date().toISOString() },
  { id: 'l3', name: 'Urgent', color: '#eb9b00', created_at: new Date().toISOString() },
];

const getTodayDateString = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

const INITIAL_TASKS = [
  {
    id: 't1',
    title: 'For you: getting started with Todoist (Watch) 🎬',
    description: 'Learn how to make the most out of your tasks.',
    is_completed: false,
    priority: 2, // Priority 2 (orange)
    due_date: getTodayDateString(0),
    project_id: 'p1',
    created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
  },
  {
    id: 't2',
    title: 'Todoist on mobile (Watch | Download)',
    description: 'You are 7x more likely to complete your tasks when you download Todoist on 2+ devices!',
    is_completed: false,
    priority: 4, // Priority 4 (grey)
    due_date: getTodayDateString(0),
    project_id: 'p1',
    created_at: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
  },
  {
    id: 't3',
    title: 'All about tasks (Watch)',
    description: 'Discover how to schedule tasks, set priorities, and keep everything in order.',
    is_completed: false,
    priority: 3, // Priority 3 (blue)
    due_date: getTodayDateString(1), // Tomorrow
    project_id: 'p1',
    created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
  {
    id: 't4',
    title: 'assessment',
    description: 'Review mockups and build the application core.',
    is_completed: true,
    priority: 1, // Priority 1 (red)
    due_date: getTodayDateString(0),
    project_id: null, // Inbox
    completed_at: new Date(Date.now() - 180000).toISOString(), // 3 mins ago
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 't5',
    title: 'another task',
    description: 'Quick check-in on project setup.',
    is_completed: true,
    priority: 4,
    due_date: getTodayDateString(0),
    project_id: null, // Inbox
    completed_at: new Date(Date.now() - 300000).toISOString(), // 5 mins ago
    created_at: new Date(Date.now() - 86400000).toISOString(),
  }
];

const INITIAL_TASK_LABELS = [
  { task_id: 't1', label_id: 'l1' },
  { task_id: 't1', label_id: 'l2' },
];

// Helper to load/save from localStorage for fallback mode
const loadLocal = (key, fallback) => {
  const val = localStorage.getItem(key);
  if (!val) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  return JSON.parse(val);
};

const saveLocal = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const databaseService = {
  getDbMode: () => {
    return supabase ? 'supabase' : 'local';
  },

  getSavedConfig: () => {
    return getSavedCredentials();
  },

  configureSupabase: (url, key) => {
    if (!url || !key) {
      localStorage.removeItem('TODOIST_SUPABASE_URL');
      localStorage.removeItem('TODOIST_SUPABASE_ANON_KEY');
      supabase = null;
      window.location.reload();
      return { success: true, mode: 'local' };
    }
    try {
      createClient(url, key); // Test initialization
      localStorage.setItem('TODOIST_SUPABASE_URL', url);
      localStorage.setItem('TODOIST_SUPABASE_ANON_KEY', key);
      window.location.reload();
      return { success: true, mode: 'supabase' };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // PROJECTS API
  getProjects: async () => {
    if (supabase) {
      const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: true });
      if (!error) return data;
      console.error('Supabase error fetching projects:', error);
    }
    return loadLocal('todoist_projects', INITIAL_PROJECTS);
  },

  createProject: async (name, color = '#db4c3f') => {
    const newProj = {
      name,
      color,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('projects').insert([newProj]).select();
      if (!error && data) return data[0];
      console.error('Supabase error creating project:', error);
    }

    // Local fallback
    const localProj = {
      id: 'p_' + Math.random().toString(36).substr(2, 9),
      ...newProj
    };
    const projects = loadLocal('todoist_projects', INITIAL_PROJECTS);
    projects.push(localProj);
    saveLocal('todoist_projects', projects);
    return localProj;
  },

  deleteProject: async (id) => {
    if (supabase) {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (!error) return true;
      console.error('Supabase error deleting project:', error);
    }

    const projects = loadLocal('todoist_projects', INITIAL_PROJECTS);
    const filtered = projects.filter(p => p.id !== id);
    saveLocal('todoist_projects', filtered);

    // Cascading delete tasks in local storage
    const tasks = loadLocal('todoist_tasks', INITIAL_TASKS);
    const tasksFiltered = tasks.map(t => t.project_id === id ? { ...t, project_id: null } : t);
    saveLocal('todoist_tasks', tasksFiltered);

    return true;
  },

  // LABELS API
  getLabels: async () => {
    if (supabase) {
      const { data, error } = await supabase.from('labels').select('*').order('created_at', { ascending: true });
      if (!error) return data;
      console.error('Supabase error fetching labels:', error);
    }
    return loadLocal('todoist_labels', INITIAL_LABELS);
  },

  createLabel: async (name, color = '#777777') => {
    const newLabel = {
      name,
      color,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('labels').insert([newLabel]).select();
      if (!error && data) return data[0];
      console.error('Supabase error creating label:', error);
    }

    // Local fallback
    const localLabel = {
      id: 'l_' + Math.random().toString(36).substr(2, 9),
      ...newLabel
    };
    const labels = loadLocal('todoist_labels', INITIAL_LABELS);
    labels.push(localLabel);
    saveLocal('todoist_labels', labels);
    return localLabel;
  },

  deleteLabel: async (id) => {
    if (supabase) {
      const { error } = await supabase.from('labels').delete().eq('id', id);
      if (!error) return true;
      console.error('Supabase error deleting label:', error);
    }

    const labels = loadLocal('todoist_labels', INITIAL_LABELS);
    const filtered = labels.filter(l => l.id !== id);
    saveLocal('todoist_labels', filtered);

    // Cascading delete jointable records locally
    const relations = loadLocal('todoist_task_labels', INITIAL_TASK_LABELS);
    const relsFiltered = relations.filter(r => r.label_id !== id);
    saveLocal('todoist_task_labels', relsFiltered);

    return true;
  },

  // TASKS API
  getTasks: async () => {
    if (supabase) {
      const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
      if (!error) {
        // Also fetch labels mappings
        const { data: rels } = await supabase.from('task_labels').select('*');
        return { tasks: data, labelRelations: rels || [] };
      }
      console.error('Supabase error fetching tasks:', error);
    }
    const tasks = loadLocal('todoist_tasks', INITIAL_TASKS);
    const rels = loadLocal('todoist_task_labels', INITIAL_TASK_LABELS);
    return { tasks, labelRelations: rels };
  },

  createTask: async ({ title, description = '', priority = 4, due_date = null, project_id = null, labelIds = [] }) => {
    const newTask = {
      title,
      description,
      is_completed: false,
      priority,
      due_date,
      project_id,
      completed_at: null,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('tasks').insert([newTask]).select();
      if (error || !data) {
        console.error('Supabase error creating task:', error);
        throw new Error(error?.message || 'Failed to create task');
      }
      const createdTask = data[0];
      // Insert label relationships
      if (labelIds.length > 0) {
        const rels = labelIds.map(lid => ({ task_id: createdTask.id, label_id: lid }));
        await supabase.from('task_labels').insert(rels);
      }
      return { ...createdTask, labelIds };
    }

    // Local fallback
    const localTask = {
      id: 't_' + Math.random().toString(36).substr(2, 9),
      ...newTask
    };
    const tasks = loadLocal('todoist_tasks', INITIAL_TASKS);
    tasks.unshift(localTask);
    saveLocal('todoist_tasks', tasks);

    if (labelIds.length > 0) {
      const rels = loadLocal('todoist_task_labels', INITIAL_TASK_LABELS);
      labelIds.forEach(lid => {
        rels.push({ task_id: localTask.id, label_id: lid });
      });
      saveLocal('todoist_task_labels', rels);
    }

    return { ...localTask, labelIds };
  },

  updateTask: async (id, updates, labelIds = null) => {
    if (updates.is_completed !== undefined) {
      updates.completed_at = updates.is_completed ? new Date().toISOString() : null;
    }

    if (supabase) {
      const { data, error } = await supabase.from('tasks').update(updates).eq('id', id).select();
      if (error) {
        console.error('Supabase error updating task:', error);
        throw new Error(error.message);
      }
      if (labelIds !== null) {
        // Clear old label mappings
        await supabase.from('task_labels').delete().eq('task_id', id);
        // Insert new ones
        if (labelIds.length > 0) {
          const rels = labelIds.map(lid => ({ task_id: id, label_id: lid }));
          await supabase.from('task_labels').insert(rels);
        }
      }
      return data[0];
    }

    const tasks = loadLocal('todoist_tasks', INITIAL_TASKS);
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks[index] = { ...tasks[index], ...updates };
      saveLocal('todoist_tasks', tasks);
    }

    if (labelIds !== null) {
      let rels = loadLocal('todoist_task_labels', INITIAL_TASK_LABELS);
      rels = rels.filter(r => r.task_id !== id);
      labelIds.forEach(lid => {
        rels.push({ task_id: id, label_id: lid });
      });
      saveLocal('todoist_task_labels', rels);
    }

    return tasks[index];
  },

  deleteTask: async (id) => {
    if (supabase) {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (!error) return true;
      console.error('Supabase error deleting task:', error);
    }

    const tasks = loadLocal('todoist_tasks', INITIAL_TASKS);
    const filtered = tasks.filter(t => t.id !== id);
    saveLocal('todoist_tasks', filtered);

    const rels = loadLocal('todoist_task_labels', INITIAL_TASK_LABELS);
    const relsFiltered = rels.filter(r => r.task_id !== id);
    saveLocal('todoist_task_labels', relsFiltered);

    return true;
  },

  // Delete all completed tasks
  clearHistory: async () => {
    if (supabase) {
      const { error } = await supabase.from('tasks').delete().eq('is_completed', true);
      if (!error) return true;
      console.error('Supabase error clearing history:', error);
      throw new Error(error.message);
    }

    const tasks = loadLocal('todoist_tasks', INITIAL_TASKS);
    const filtered = tasks.filter(t => !t.is_completed);
    saveLocal('todoist_tasks', filtered);
    return true;
  },

  // AUTH API
  signUp: async (email, password) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      return data.user;
    }

    // LocalStorage fallback Auth
    const users = loadLocal('todoist_users', []);
    const existing = users.find(u => u.email === email);
    if (existing) {
      throw new Error('A user with this email already exists.');
    }

    const newUser = { id: 'u_' + Math.random().toString(36).substr(2, 9), email, password };
    users.push(newUser);
    saveLocal('todoist_users', users);

    const sessionUser = { id: newUser.id, email: newUser.email };
    saveLocal('todoist_session', sessionUser);
    return sessionUser;
  },

  signIn: async (email, password) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data.user;
    }

    // LocalStorage fallback Auth
    const users = loadLocal('todoist_users', []);
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const sessionUser = { id: user.id, email: user.email };
    saveLocal('todoist_session', sessionUser);
    return sessionUser;
  },

  signOut: async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return true;
    }

    localStorage.removeItem('todoist_session');
    return true;
  },

  getCurrentUser: async () => {
    if (supabase) {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) return null;
      return session?.user || null;
    }

    return loadLocal('todoist_session', null);
  },

  // Seed default guest user for quick access
  signInGuest: async () => {
    const guestUser = { id: 'guest', email: 'guest@todoist.clone' };
    saveLocal('todoist_session', guestUser);
    return guestUser;
  },

  // Reset to initial mock state (local storage only)
  resetToMockData: () => {
    localStorage.removeItem('todoist_projects');
    localStorage.removeItem('todoist_labels');
    localStorage.removeItem('todoist_tasks');
    localStorage.removeItem('todoist_task_labels');
    localStorage.removeItem('todoist_session');
    localStorage.removeItem('todoist_users');
    window.location.reload();
  }
};
