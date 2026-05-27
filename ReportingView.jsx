import React from 'react';
import { Award, CheckCircle2, ChevronDown, Download, Share2, Trash2 } from 'lucide-react';

export default function ReportingView({
  tasks = [],
  projects = [],
  onClearHistory,
}) {
  // Filter for completed tasks only, sorted by completion date descending
  const completedTasks = tasks
    .filter(t => t.is_completed)
    .sort((a, b) => new Date(b.completed_at || b.created_at) - new Date(a.completed_at || a.created_at));

  // Daily productivity stats
  const dailyGoal = 5;
  const completedToday = completedTasks.filter(t => {
    if (!t.completed_at) return false;
    const compDate = new Date(t.completed_at).toDateString();
    const today = new Date().toDateString();
    return compDate === today;
  }).length;

  const weeklyGoal = 30;
  const completedThisWeek = completedTasks.length; // Approximate with total completions for simple demo

  // Group completed tasks by completion date string
  const groupCompletedTasks = () => {
    const groups = {};
    completedTasks.forEach(task => {
      const date = new Date(task.completed_at || task.created_at);
      const dateKey = date.toISOString().split('T')[0];
      if (!groups[dateKey]) {
        groups[dateKey] = {
          dateObj: date,
          items: []
        };
      }
      groups[dateKey].items.push(task);
    });
    return Object.values(groups).sort((a, b) => b.dateObj - a.dateObj);
  };

  const completedGroups = groupCompletedTasks();

  const getDayHeading = (date) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const key = date.toISOString().split('T')[0];
    const formattedDate = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
    
    if (key === todayStr) {
      return `${formattedDate} · Today · ${weekday}`;
    }
    return `${formattedDate} · ${weekday}`;
  };

  const getRelativeTimeString = (dateStr) => {
    if (!dateStr) return 'some time ago';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 py-8">
      {/* Title Header with Actions */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            Reporting: My completed tasks
            <ChevronDown className="w-5 h-5 text-gray-400 mt-1 cursor-pointer" />
          </h1>
          <p className="text-xs text-gray-500 font-medium">Analyze and review your workflow metrics.</p>
        </div>
        <div className="flex items-center space-x-2">
          {completedTasks.length > 0 && (
            <button 
              onClick={onClearHistory}
              className="flex items-center gap-1 px-3 py-1.5 border border-red-200 rounded text-xs font-semibold text-red-600 hover:bg-red-50 transition bg-white"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove History
            </button>
          )}
          <button 
            onClick={() => alert('Exporting data as CSV...')}
            className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded text-xs font-semibold text-gray-600 hover:bg-gray-50 transition bg-white"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Filter Tabs Row */}
      <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-6 font-medium">
        <select className="border border-gray-200 rounded px-2.5 py-1 bg-white focus:outline-none">
          <option>All workspaces</option>
        </select>
        <select className="border border-gray-200 rounded px-2.5 py-1 bg-white focus:outline-none">
          <option>All projects</option>
        </select>
        <select className="border border-gray-200 rounded px-2.5 py-1 bg-white focus:outline-none">
          <option>Everyone</option>
        </select>
        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 border border-green-100 text-green-700 rounded">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          Completed tasks
        </span>
        <select className="border border-gray-200 rounded px-2.5 py-1 bg-white focus:outline-none">
          <option>Any date</option>
        </select>
      </div>

      {/* Productivity Stats Dashboard Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        
        {/* Daily Goal Card */}
        <div className="bg-white border border-gray-150 rounded-lg p-4 flex items-center space-x-4 shadow-sm">
          <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center text-todoist-red">
            <Award className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Daily Goal</span>
            <div className="flex items-baseline space-x-1 mt-0.5">
              <span className="text-2xl font-black text-gray-800">{completedToday}</span>
              <span className="text-sm font-medium text-gray-400">/ {dailyGoal} tasks</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-todoist-red h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((completedToday / dailyGoal) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Total Completed Card */}
        <div className="bg-white border border-gray-150 rounded-lg p-4 flex items-center space-x-4 shadow-sm">
          <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Total Accomplished</span>
            <div className="flex items-baseline space-x-1 mt-0.5">
              <span className="text-2xl font-black text-gray-800">{completedThisWeek}</span>
              <span className="text-sm font-medium text-gray-400">tasks total</span>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 font-medium">Keep up the great momentum!</p>
          </div>
        </div>
      </div>

      {/* Completion History List */}
      <div className="space-y-6">
        {completedGroups.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-gray-200 rounded-lg bg-gray-50/50">
            <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-600">No completed tasks yet</p>
            <p className="text-xs text-gray-400 mt-0.5">Once you finish tasks, they will appear here in your productivity logs.</p>
          </div>
        ) : (
          completedGroups.map(group => (
            <div key={group.dateObj.toISOString()} className="space-y-2">
              {/* Day Header */}
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 border-b border-gray-100 pb-1.5 flex justify-between">
                <span>{getDayHeading(group.dateObj)}</span>
                <span className="text-[10px] font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {group.items.length} {group.items.length === 1 ? 'task' : 'tasks'}
                </span>
              </h3>

              {/* Items under this day */}
              <div className="divide-y divide-gray-100 bg-white border border-gray-150 rounded-lg overflow-hidden">
                {group.items.map(task => {
                  const project = projects.find(p => p.id === task.project_id);
                  return (
                    <div key={task.id} className="flex items-center space-x-3 p-3.5 hover:bg-gray-50/50 transition">
                      <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 font-medium truncate">
                          You completed <span className="font-semibold text-gray-800 bg-gray-50 border border-gray-200 px-1 py-0.5 rounded text-xs leading-none">{task.title}</span>
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-400 font-bold uppercase">
                          <span>{project ? project.name : 'Inbox'}</span>
                          <span>•</span>
                          <span>{getRelativeTimeString(task.completed_at || task.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}

        <div className="text-center text-xs text-gray-400 py-4 font-semibold uppercase tracking-widest">
          That's it. No more history to load.
        </div>
      </div>
    </div>
  );
}
