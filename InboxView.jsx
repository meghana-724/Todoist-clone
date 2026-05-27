import React from 'react';
import TaskItem from '../components/TaskItem';
import { Plus } from 'lucide-react';

export default function InboxView({
  tasks = [],
  projects = [],
  labels = [],
  labelRelations = [],
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onOpenAddTask,
}) {
  const inboxTasks = tasks.filter((t) => !t.project_id && !t.is_completed);

  return (
    <div className="max-w-[800px] mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Inbox</h1>
      </div>

      {inboxTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          {/* Beautiful SVG Inbox empty state illustration */}
          <div className="w-56 h-40 mb-6 relative">
            <svg viewBox="0 0 200 150" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Cloud back */}
              <path d="M40 70c0-15 12-27 27-27 4 0 8 1 12 2C87 35 98 30 110 30c20 0 37 15 40 35 12 2 20 12 20 25s-10 23-23 23H67c-15 0-27-12-27-27z" fill="#f1f5f9" opacity="0.7" />
              {/* Plant leaves */}
              <path d="M150 95c3 0 10-15 15-20s8 3 5 10c-3 8-12 18-20 18v-8z" fill="#d1fae5" />
              <path d="M155 95c5-3 14-8 22-8s1 7-5 12c-7 5-17 4-22 4v-8z" fill="#a7f3d0" />
              <path d="M35 100c-2-3-8-12-12-15s-5 3-2 8c3 5 9 12 14 12v-5z" fill="#d1fae5" />
              {/* Gold Box Container */}
              <rect x="55" y="65" width="90" height="50" rx="8" fill="#fef08a" />
              <rect x="55" y="73" width="90" height="42" rx="4" fill="#fde047" />
              {/* Box Opening Shadow */}
              <path d="M55 73h90v8H55v-8z" fill="#eab308" opacity="0.3" />
              {/* Sun sparkles */}
              <circle cx="140" cy="35" r="4" fill="#fef08a" />
              <circle cx="28" cy="70" r="3" fill="#fef08a" />
            </svg>
          </div>
          
          <h3 className="text-base font-semibold text-gray-800 mb-1">Capture now, plan later</h3>
          <p className="text-sm text-gray-500 max-w-sm mb-6 leading-relaxed">
            Inbox is your go-to spot for quick task entry. Clear your mind now, organize when you're ready.
          </p>

          <button
            onClick={() => onOpenAddTask(null, null)}
            className="flex items-center gap-1.5 px-4 py-2 bg-todoist-red hover:bg-todoist-darkRed text-white text-sm font-semibold rounded-md transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add task
          </button>
        </div>
      ) : (
        <div className="space-y-1">
          {inboxTasks.map((task) => (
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

          {/* Add Task Trigger link at the end of the list */}
          <button
            onClick={() => onOpenAddTask(null, null)}
            className="w-full flex items-center space-x-2 py-2.5 px-2 text-gray-400 hover:text-todoist-red transition duration-150 text-sm group"
          >
            <span className="w-5 h-5 rounded-full border border-transparent group-hover:border-todoist-red group-hover:bg-red-50 flex items-center justify-center">
              <Plus className="w-4 h-4 text-todoist-red" />
            </span>
            <span className="font-medium">Add task</span>
          </button>
        </div>
      )}
    </div>
  );
}
