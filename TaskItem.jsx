import React from 'react';
import { Calendar, Edit3, Trash2, CheckCircle2, MessageSquare } from 'lucide-react';

const PRIORITY_RING_COLORS = {
  1: 'border-red-600 hover:bg-red-50 text-red-600',
  2: 'border-orange-500 hover:bg-orange-50 text-orange-500',
  3: 'border-blue-500 hover:bg-blue-50 text-blue-500',
  4: 'border-gray-400 hover:bg-gray-50 text-gray-400',
};

const PRIORITY_CHECK_COLORS = {
  1: 'bg-red-600 text-white',
  2: 'bg-orange-500 text-white',
  3: 'bg-blue-500 text-white',
  4: 'bg-gray-400 text-white',
};

export default function TaskItem({ task, projects = [], labels = [], labelRelations = [], onToggleComplete, onEdit, onDelete }) {
  const project = projects.find(p => p.id === task.project_id);
  
  // Get labels for this task
  const taskLabelIds = labelRelations
    .filter(r => r.task_id === task.id)
    .map(r => r.label_id);
  const taskLabels = labels.filter(l => taskLabelIds.includes(l.id));

  // Determine date styling
  const isOverdue = task.due_date && new Date(task.due_date + 'T23:59:59') < new Date() && !task.is_completed;
  const isToday = task.due_date === new Date().toISOString().split('T')[0];

  const getFormattedDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (dateStr === today.toISOString().split('T')[0]) return 'Today';
    if (dateStr === tomorrow.toISOString().split('T')[0]) return 'Tomorrow';
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="group flex items-start space-x-3 py-3 px-2 border-b border-gray-100 hover:bg-gray-50/50 transition duration-150 relative">
      {/* Checkbox */}
      <button
        onClick={() => onToggleComplete(task.id, !task.is_completed)}
        className={`w-[20px] h-[20px] rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all mt-1 ${
          task.is_completed 
            ? PRIORITY_CHECK_COLORS[task.priority] + ' border-transparent' 
            : PRIORITY_RING_COLORS[task.priority]
        }`}
      >
        {task.is_completed && <CheckCircle2 className="w-4.5 h-4.5 text-white" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h4 className={`text-[14px] leading-tight text-gray-800 break-words ${task.is_completed ? 'line-through text-gray-400' : 'font-normal'}`}>
              {task.title}
            </h4>
            {task.description && (
              <p className={`text-[12px] text-gray-500 break-words leading-relaxed ${task.is_completed ? 'line-through text-gray-300' : ''}`}>
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Task Meta Row */}
        <div className="flex flex-wrap items-center gap-2.5 mt-2 text-[11px] text-gray-500 font-medium">
          {/* Due date */}
          {task.due_date && !task.is_completed && (
            <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded ${
              isOverdue ? 'text-red-600 bg-red-50' : isToday ? 'text-green-600 bg-green-50' : 'text-gray-600 bg-gray-100'
            }`}>
              <Calendar className="w-3 h-3" />
              {getFormattedDate(task.due_date)}
            </span>
          )}

          {/* Project Tag */}
          <span className="flex items-center gap-0.5 text-gray-400 hover:text-gray-600">
            <span>#</span>
            <span className="truncate max-w-[120px]">
              {project ? project.name : 'Inbox'}
            </span>
          </span>

          {/* Labels */}
          {taskLabels.map(l => (
            <span 
              key={l.id} 
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] text-gray-600 border border-gray-200"
              style={{ borderLeftColor: l.color, borderLeftWidth: '3px' }}
            >
              {l.name}
            </span>
          ))}
        </div>
      </div>

      {/* Actions (Visible on Hover) */}
      <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1.5 transition duration-150 absolute right-3 top-3 bg-white pl-2">
        <button
          onClick={() => onEdit(task)}
          className="p-1 text-gray-400 hover:text-gray-700 rounded hover:bg-gray-100 transition"
          title="Edit task"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition"
          title="Delete task"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
