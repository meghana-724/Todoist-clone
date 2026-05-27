import React, { useState } from 'react';
import TaskItem from '../components/TaskItem';
import { Plus, Tag, Flag, Eye, EyeOff, Trash2 } from 'lucide-react';

const LABEL_COLORS = [
  { name: 'Grey', value: '#777777' },
  { name: 'Red', value: '#db4c3f' },
  { name: 'Orange', value: '#ff9a00' },
  { name: 'Yellow', value: '#fad02c' },
  { name: 'Green', value: '#3fdb7f' },
  { name: 'Blue', value: '#3f9bdb' },
  { name: 'Purple', value: '#9b59b6' },
  { name: 'Pink', value: '#ff8a9a' },
];

export default function FiltersLabelsView({
  tasks = [],
  projects = [],
  labels = [],
  labelRelations = [],
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onCreateLabel,
  onDeleteLabel,
}) {
  const [activeTab, setActiveTab] = useState(null); // Type + ID: e.g., 'filter-priority-1' or 'label-l1'
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#777777');
  const [showAddLabel, setShowAddLabel] = useState(false);

  const handleAddLabel = (e) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;
    onCreateLabel(newLabelName.trim(), newLabelColor);
    setNewLabelName('');
    setNewLabelColor('#777777');
    setShowAddLabel(false);
  };

  // Helper to filter tasks based on selection
  const getFilteredTasks = () => {
    if (!activeTab) return [];
    const activeTasks = tasks.filter(t => !t.is_completed);

    if (activeTab.startsWith('filter-')) {
      const filterId = activeTab.replace('filter-', '');
      if (filterId === 'assigned') {
        // Mock 'assigned to me': return all tasks
        return activeTasks;
      } else if (filterId === 'p1') {
        return activeTasks.filter(t => t.priority === 1);
      }
    } else if (activeTab.startsWith('label-')) {
      const labelId = activeTab.replace('label-', '');
      const taskIdsWithLabel = labelRelations
        .filter(r => r.label_id === labelId)
        .map(r => r.task_id);
      return activeTasks.filter(t => taskIdsWithLabel.includes(t.id));
    }
    return [];
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="max-w-[800px] mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Filters & Labels</h1>

      {/* Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Navigation Sidebar Lists */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Filters List */}
          <div>
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 border-b border-gray-100 pb-1">
              <span>My Filters</span>
            </div>
            <div className="space-y-1">
              {/* Assigned to me */}
              <button
                onClick={() => setActiveTab(activeTab === 'filter-assigned' ? null : 'filter-assigned')}
                className={`w-full flex items-center justify-between p-2 rounded text-sm transition font-medium ${
                  activeTab === 'filter-assigned' 
                    ? 'bg-red-50 text-todoist-red font-semibold' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Tag className="w-4 h-4 text-gray-400" />
                  <span>Assigned to me</span>
                </div>
                {activeTab === 'filter-assigned' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gray-400" />}
              </button>

              {/* Priority 1 */}
              <button
                onClick={() => setActiveTab(activeTab === 'filter-p1' ? null : 'filter-p1')}
                className={`w-full flex items-center justify-between p-2 rounded text-sm transition font-medium ${
                  activeTab === 'filter-p1' 
                    ? 'bg-red-50 text-todoist-red font-semibold' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Flag className="w-4 h-4 text-red-500" />
                  <span>Priority 1</span>
                </div>
                {activeTab === 'filter-p1' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gray-400" />}
              </button>
            </div>
          </div>

          {/* Labels List */}
          <div>
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 border-b border-gray-100 pb-1">
              <span>Labels</span>
              <button 
                onClick={() => setShowAddLabel(!showAddLabel)} 
                className="text-gray-400 hover:text-todoist-red transition"
                title="Add Label"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Inline Add Label Form */}
            {showAddLabel && (
              <form onSubmit={handleAddLabel} className="bg-gray-50 p-3 rounded-md border border-gray-200 mb-3 space-y-3">
                <input
                  type="text"
                  placeholder="Label name"
                  value={newLabelName}
                  onChange={e => setNewLabelName(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-todoist-red bg-white"
                  required
                />
                <div>
                  <span className="text-[10px] text-gray-500 block mb-1">Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {LABEL_COLORS.map(c => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setNewLabelColor(c.value)}
                        className={`w-5 h-5 rounded-full border transition-all ${
                          newLabelColor === c.value ? 'border-gray-800 scale-110 shadow-sm' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex justify-end space-x-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowAddLabel(false)}
                    className="px-2 py-1 text-gray-500 hover:bg-gray-150 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-2 py-1 bg-todoist-red text-white font-semibold rounded hover:bg-todoist-darkRed"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            {labels.length === 0 ? (
              <p className="text-xs text-gray-400 p-2 italic">Your list of labels will show up here.</p>
            ) : (
              <div className="space-y-1">
                {labels.map(l => (
                  <div 
                    key={l.id}
                    className={`group w-full flex items-center justify-between p-1.5 rounded text-sm transition font-medium ${
                      activeTab === `label-${l.id}` 
                        ? 'bg-red-50 text-todoist-red font-semibold' 
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => setActiveTab(activeTab === `label-${l.id}` ? null : `label-${l.id}`)}
                      className="flex-1 flex items-center space-x-2.5 text-left"
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: l.color }} />
                      <span className="truncate">{l.name}</span>
                    </button>
                    <div className="flex items-center space-x-1.5">
                      <button 
                        onClick={() => setActiveTab(activeTab === `label-${l.id}` ? null : `label-${l.id}`)}
                        className="text-gray-400 hover:text-gray-600 p-0.5"
                      >
                        {activeTab === `label-${l.id}` ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button 
                        onClick={() => onDeleteLabel(l.id)} 
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition p-0.5"
                        title="Delete Label"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selected Filter/Label Task Panel */}
        <div className="md:col-span-7 border border-gray-150 rounded-lg p-5 bg-white min-h-[300px] flex flex-col">
          {!activeTab ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <Tag className="w-12 h-12 text-gray-200 mb-2" />
              <p className="text-sm font-semibold text-gray-600">No filter or label selected</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                Select an item on the left list to view and manage associated active tasks.
              </p>
            </div>
          ) : (
            <div className="flex-1">
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 mb-3">
                {activeTab.startsWith('filter-') 
                  ? `Filter: ${activeTab === 'filter-assigned' ? 'Assigned to me' : 'Priority 1'}`
                  : `Label: ${labels.find(l => l.id === activeTab.replace('label-', ''))?.name || 'Label Tasks'}`}
              </h3>

              {filteredTasks.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-6 text-center">
                  No active tasks found matching this criteria.
                </p>
              ) : (
                <div className="space-y-0.5">
                  {filteredTasks.map(task => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      projects={projects}
                      labels={labels}
                      labelRelations={labelRelations}
                      onToggleComplete={onToggleComplete}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
