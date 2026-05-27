import React, { useState } from 'react';
import TaskItem from '../components/TaskItem';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';

export default function UpcomingView({
  tasks = [],
  projects = [],
  labels = [],
  labelRelations = [],
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onOpenAddTask,
}) {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  // Helper: Get list of 7 days starting from Monday of the current week (adjusted by week offset)
  const getWeekDates = (offsetWeeks = 0) => {
    const today = new Date();
    const day = today.getDay(); // 0 is Sun, 1 is Mon, etc.
    const mondayDiff = day === 0 ? -6 : 1 - day; // calculate diff to get to Monday
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() + mondayDiff + (offsetWeeks * 7));

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const weekDates = getWeekDates(currentWeekOffset);
  const activeMonthName = weekDates[3].toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Format date to YYYY-MM-DD
  const formatDateKey = (date) => date.toISOString().split('T')[0];

  const getDayHeading = (date) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    const formattedDate = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
    
    const key = formatDateKey(date);
    if (key === todayStr) {
      return `${formattedDate} · Today · ${weekday}`;
    } else if (key === tomorrowStr) {
      return `${formattedDate} · Tomorrow · ${weekday}`;
    }
    return `${formattedDate} · ${weekday}`;
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 py-8">
      {/* Header with Nav */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Upcoming</h1>
          <p className="text-xs text-gray-500 font-medium mt-1">{activeMonthName}</p>
        </div>
        <div className="flex items-center space-x-2 border border-gray-200 rounded-md p-1 bg-white">
          <button 
            onClick={() => setCurrentWeekOffset(prev => prev - 1)}
            className="p-1 hover:bg-gray-100 rounded text-gray-600 transition"
            title="Previous Week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setCurrentWeekOffset(0)}
            className="px-2 py-1 text-xs font-semibold hover:bg-gray-100 rounded text-gray-700 transition"
          >
            Today
          </button>
          <button 
            onClick={() => setCurrentWeekOffset(prev => prev + 1)}
            className="p-1 hover:bg-gray-100 rounded text-gray-600 transition"
            title="Next Week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Week Timeline Bar */}
      <div className="grid grid-cols-7 gap-1 border-b border-gray-150 pb-4 mb-6">
        {weekDates.map((date, idx) => {
          const isToday = formatDateKey(date) === new Date().toISOString().split('T')[0];
          const isSelected = isToday; // Focus indicator
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
          const dayNum = date.getDate();

          return (
            <div 
              key={idx} 
              className={`flex flex-col items-center p-2 rounded-md transition duration-150 ${
                isToday 
                  ? 'bg-red-50 border border-red-100' 
                  : 'hover:bg-gray-50'
              }`}
            >
              <span className="text-[10px] uppercase font-bold text-gray-400">
                {dayName}
              </span>
              <span className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold mt-1 ${
                isToday 
                  ? 'bg-todoist-red text-white' 
                  : 'text-gray-700'
              }`}>
                {dayNum}
              </span>
            </div>
          );
        })}
      </div>

      {/* Lists Grouped by Day */}
      <div className="space-y-8">
        {weekDates.map((date) => {
          const dateStr = formatDateKey(date);
          const dayTasks = tasks.filter(t => t.due_date === dateStr && !t.is_completed);

          return (
            <div key={dateStr} className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 border-b border-gray-100 pb-1.5 flex justify-between">
                <span>{getDayHeading(date)}</span>
                {dayTasks.length > 0 && (
                  <span className="text-[10px] text-todoist-red font-semibold bg-red-50 px-1.5 py-0.5 rounded">
                    {dayTasks.length} {dayTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                )}
              </h3>

              {dayTasks.length > 0 ? (
                <div className="space-y-0.5">
                  {dayTasks.map(task => (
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
              ) : (
                <p className="text-[12px] text-gray-400 italic px-2 py-1">No tasks scheduled.</p>
              )}

              {/* Add Task Trigger Under Each Day */}
              <button
                onClick={() => onOpenAddTask(dateStr, null)}
                className="flex items-center space-x-2 py-1.5 px-2 text-gray-400 hover:text-todoist-red transition duration-150 text-xs group"
              >
                <Plus className="w-3.5 h-3.5 text-todoist-red" />
                <span className="font-semibold">Add task</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
