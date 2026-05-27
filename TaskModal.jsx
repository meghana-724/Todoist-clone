import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, Flag, Hash, Tag, Paperclip, Bell, Mic, MoreHorizontal, Inbox, ChevronDown } from 'lucide-react';

const PRIORITIES = [
  { level: 1, name: 'Priority 1', color: 'text-red-500 hover:bg-red-50 border-red-200' },
  { level: 2, name: 'Priority 2', color: 'text-orange-500 hover:bg-orange-50 border-orange-200' },
  { level: 3, name: 'Priority 3', color: 'text-blue-500 hover:bg-blue-50 border-blue-200' },
  { level: 4, name: 'Priority 4', color: 'text-gray-500 hover:bg-gray-50 border-gray-200' },
];

export default function TaskModal({
  isOpen,
  onClose,
  onSave,
  task = null,
  projects = [],
  labels = [],
  defaultDate = null,
  defaultProjectId = null,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState(4);
  const [dueDate, setDueDate] = useState('');
  const [selectedLabels, setSelectedLabels] = useState([]);
  
  // Custom dropdown toggles
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showLabelsDropdown, setShowLabelsDropdown] = useState(false);
  const [dictating, setDictating] = useState(false);

  const dateInputRef = useRef(null);

  // Sync state if editing
  useEffect(() => {
    if (isOpen) {
      if (task) {
        setTitle(task.title || '');
        setDescription(task.description || '');
        setProjectId(task.project_id || '');
        setPriority(task.priority || 4);
        setDueDate(task.due_date || '');
        setSelectedLabels(task.labelIds || []);
      } else {
        setTitle('');
        setDescription('');
        setProjectId(defaultProjectId || '');
        setPriority(4);
        setDueDate(defaultDate || '');
        setSelectedLabels([]);
      }
      setShowPriorityDropdown(false);
      setShowLabelsDropdown(false);
      setDictating(false);
    }
  }, [isOpen, task, defaultDate, defaultProjectId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      project_id: projectId === '' ? null : projectId,
      priority,
      due_date: dueDate === '' ? null : dueDate,
      labelIds: selectedLabels,
    });
    onClose();
  };

  const handleDictate = () => {
    if (dictating) {
      setDictating(false);
      return;
    }
    setDictating(true);
    // Simulate typing
    let phrase = 'Call supplier tomorrow morning';
    let index = 0;
    setTitle('');
    const interval = setInterval(() => {
      if (index < phrase.length) {
        setTitle(prev => prev + phrase[index]);
        index++;
      } else {
        clearInterval(interval);
        setDictating(false);
      }
    }, 60);
  };

  if (!isOpen) return null;

  const currentProject = projects.find(p => p.id === projectId);

  return (
    <div className="fixed inset-0 bg-gray-400/30 z-50 flex items-center justify-center p-4">
      {/* Container matching high fidelity task inline box */}
      <div className="bg-white rounded-xl max-w-xl w-full shadow-2xl overflow-visible border border-gray-200">
        
        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          
          {/* Header area with DICTATE trigger */}
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-800">
              {task ? 'Edit task details' : 'Quick add task'}
            </h3>
            
            <button
              type="button"
              onClick={handleDictate}
              className={`flex items-center space-x-1.5 px-2.5 py-1 border rounded-md text-[10px] font-bold uppercase transition duration-150 ${
                dictating 
                  ? 'border-red-400 bg-red-50 text-todoist-red animate-pulse' 
                  : 'border-gray-250 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Mic className={`w-3.5 h-3.5 ${dictating ? 'text-todoist-red' : 'text-gray-400'}`} />
              <span>{dictating ? 'Listening...' : 'Dictate'}</span>
            </button>
          </div>

          <div className="p-5 space-y-4">
            
            {/* Title & Description Form Input card */}
            <div className="border border-gray-200 rounded-lg p-3.5 focus-within:border-gray-300 focus-within:shadow-sm transition bg-white">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Call supplier tomorrow morning"
                className="w-full text-sm font-semibold placeholder-gray-400 focus:outline-none text-gray-800"
                required
                autoFocus
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="w-full text-xs placeholder-gray-400 focus:outline-none text-gray-500 resize-none mt-2 h-14"
              />
            </div>

            {/* Horizontal Selectors Row (Exactly like Screenshot 1) */}
            <div className="flex flex-wrap items-center gap-2 text-xs relative">
              
              {/* DATE BUTTON */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => dateInputRef.current?.showPicker()}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-md font-medium transition ${
                    dueDate 
                      ? 'border-green-300 bg-green-50 text-green-700' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600 bg-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{dueDate ? dueDate : 'Date'}</span>
                </button>
                <input
                  ref={dateInputRef}
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="absolute opacity-0 w-0 h-0 pointer-events-none"
                />
              </div>

              {/* ATTACHMENT BUTTON */}
              <button
                type="button"
                onClick={() => alert('Attachments can be added in a production storage tier.')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-md font-medium bg-white transition"
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>Attachment</span>
              </button>

              {/* PRIORITY BUTTON */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowPriorityDropdown(!showPriorityDropdown); setShowLabelsDropdown(false); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-md font-medium transition ${
                    priority !== 4 
                      ? 'border-orange-300 bg-orange-50 text-orange-600' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600 bg-white'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Priority {priority}</span>
                </button>

                {showPriorityDropdown && (
                  <div className="absolute left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1 w-32 animate-in fade-in duration-100">
                    {PRIORITIES.map(p => (
                      <button
                        key={p.level}
                        type="button"
                        onClick={() => { setPriority(p.level); setShowPriorityDropdown(false); }}
                        className={`w-full text-left px-3 py-1.5 hover:bg-gray-50 transition text-xs font-semibold ${p.color}`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* REMINDERS BUTTON */}
              <button
                type="button"
                onClick={() => alert('Reminders synced. You will receive notifications before the due date.')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-md font-medium bg-white transition"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Reminders</span>
              </button>

              {/* LABELS BUTTON */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowLabelsDropdown(!showLabelsDropdown); setShowPriorityDropdown(false); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-md font-medium transition ${
                    selectedLabels.length > 0 
                      ? 'border-blue-300 bg-blue-50 text-blue-600' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600 bg-white'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Labels ({selectedLabels.length})</span>
                </button>

                {showLabelsDropdown && (
                  <div className="absolute left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1 w-44 max-h-36 overflow-y-auto p-1.5 animate-in fade-in duration-100">
                    {labels.length === 0 ? (
                      <p className="text-[10px] text-gray-400 p-1.5 italic">No labels available.</p>
                    ) : (
                      labels.map(l => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setSelectedLabels(prev => 
                              prev.includes(l.id) ? prev.filter(id => id !== l.id) : [...prev, l.id]
                            );
                          }}
                          className={`w-full text-left px-2 py-1 rounded flex items-center space-x-2 hover:bg-gray-50 transition text-xs font-semibold ${
                            selectedLabels.includes(l.id) ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                          <span>{l.name}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* THREE-DOT MORE BUTTON */}
              <button
                type="button"
                className="p-1.5 border border-gray-200 hover:bg-gray-50 text-gray-400 hover:text-gray-650 rounded-md bg-white transition"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

            </div>

          </div>

          {/* Bottom Control Bar */}
          <div className="bg-gray-50 px-5 py-3.5 border-t border-gray-150 flex items-center justify-between rounded-b-xl">
            
            {/* Left: Project Selector Dropdown styled exactly like Screenshot 1 */}
            <div className="relative">
              <select
                value={projectId}
                onChange={e => setProjectId(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10 font-bold"
              >
                <option value="">Inbox</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <button
                type="button"
                className="flex items-center space-x-1.5 px-3 py-1.5 border border-gray-250 rounded-md hover:bg-gray-100 transition text-xs text-gray-700 font-bold uppercase tracking-wider bg-white"
              >
                {currentProject ? (
                  <Hash className="w-3.5 h-3.5" style={{ color: currentProject.color }} />
                ) : (
                  <Inbox className="w-3.5 h-3.5 text-gray-500" />
                )}
                <span>{currentProject ? currentProject.name : 'Inbox'}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>
            </div>

            {/* Right: Cancel and Save/Add Buttons */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-100 rounded-md font-semibold text-xs transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className={`px-4 py-2 rounded-md font-bold text-xs text-white transition-all shadow-sm ${
                  title.trim()
                    ? 'bg-todoist-red hover:bg-todoist-darkRed active:scale-[0.98]'
                    : 'bg-red-300 cursor-not-allowed'
                }`}
              >
                {task ? 'Save task' : 'Add task'}
              </button>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
