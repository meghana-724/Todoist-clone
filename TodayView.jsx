import React from 'react';
import TaskItem from '../components/TaskItem';
import { Plus, CheckCircle, Calendar, CalendarRange } from 'lucide-react';

export default function TodayView({
  tasks = [],
  projects = [],
  labels = [],
  labelRelations = [],
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onOpenAddTask,
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter((t) => t.due_date === todayStr && !t.is_completed);

  return (
    <div className="max-w-[800px] mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          Today
        </h1>
        <div className="flex items-center text-xs text-gray-500 mt-1 space-x-1">
          <CheckCircle className="w-3.5 h-3.5 text-gray-400" />
          <span>{todayTasks.length} {todayTasks.length === 1 ? 'task' : 'tasks'}</span>
        </div>
      </div>

      {/* Connect Calendar Banner from Screenshot */}
      <div className="flex justify-between items-center bg-gray-50 hover:bg-gray-100/70 border border-gray-200/50 rounded-lg p-3.5 mb-6 text-sm transition duration-150">
        <div className="flex items-center space-x-2.5">
          <CalendarRange className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-gray-700">Connect calendar</span>
        </div>
        <button 
          onClick={() => alert('Calendar integration coming soon!')}
          className="text-xs text-gray-500 hover:text-todoist-red font-semibold underline"
        >
          Connect
        </button>
      </div>

      {/* Task List */}
      {todayTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-40 h-40 mb-4 text-green-100 flex items-center justify-center rounded-full bg-green-50">
            <CheckCircle className="w-20 h-20 text-green-500" />
          </div>
          <h3 className="text-base font-semibold text-gray-800">You're all done for today!</h3>
          <p className="text-sm text-gray-500 max-w-xs mt-1">
            Enjoy your free time or capture some ideas to work on next.
          </p>
          <button
            onClick={() => onOpenAddTask(todayStr, null)}
            className="mt-6 flex items-center gap-1.5 px-4 py-2 bg-todoist-red hover:bg-todoist-darkRed text-white text-sm font-semibold rounded-md transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add task
          </button>
        </div>
      ) : (
        <div className="space-y-1">
          {todayTasks.map((task) => (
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

          {/* Add Task Trigger */}
          <button
            onClick={() => onOpenAddTask(todayStr, null)}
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
