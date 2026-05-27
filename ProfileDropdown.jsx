import React from 'react';
import { Settings, UserPlus, TrendingUp, Printer, Gift, Sparkles, RefreshCw, LogOut } from 'lucide-react';

export default function ProfileDropdown({
  isOpen,
  onClose,
  onOpenSettings,
  onOpenTeamModal,
  onOpenReporting,
  onLogout,
  tasks = [],
}) {
  if (!isOpen) return null;

  // Calculate task statistics for dropdown header
  const completedCount = tasks.filter(t => t.is_completed).length;
  const totalCount = tasks.length;
  const activeCount = totalCount - completedCount;

  return (
    <>
      {/* Invisible backdrop to close on click outside */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div className="absolute left-4 top-14 w-60 bg-white border border-gray-200 rounded-lg shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-100 text-xs text-gray-700">
        
        {/* Profile Stats Header Section */}
        <div className="px-3.5 py-2.5 hover:bg-gray-50 flex items-center justify-between border-b border-gray-100 cursor-pointer">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center font-bold text-sm text-todoist-red">
              M
            </div>
            <div>
              <p className="font-bold text-gray-800">Meghana</p>
              <p className="text-[10px] text-gray-500 font-medium">
                {activeCount}/{totalCount} tasks remaining
              </p>
            </div>
          </div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">O then P</span>
        </div>

        {/* Menu Items */}
        <div className="py-1">
          {/* Settings */}
          <button
            onClick={() => { onOpenSettings(); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-2.5">
              <Settings className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-700">Settings</span>
            </div>
            <span className="text-[9px] text-gray-400 font-bold">O then S</span>
          </button>

          {/* Add a team */}
          <button
            onClick={() => { onOpenTeamModal(); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center space-x-2.5 transition text-left"
          >
            <UserPlus className="w-4 h-4 text-gray-400" />
            <span className="font-medium text-gray-700">Add a team</span>
          </button>
        </div>

        <div className="border-t border-gray-100 my-1"></div>

        {/* Reporting, Print, Whats new */}
        <div className="py-1">
          {/* Reporting */}
          <button
            onClick={() => { onOpenReporting(); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-2.5">
              <TrendingUp className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-700">Reporting</span>
            </div>
            <span className="text-[9px] text-gray-400 font-bold">G then A</span>
          </button>

          {/* Print */}
          <button
            onClick={() => { alert('Print layout coming soon! (Ctrl+P)'); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-2.5">
              <Printer className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-700">Print</span>
            </div>
            <span className="text-[9px] text-gray-400 font-bold">Ctrl P</span>
          </button>

          {/* Whats New */}
          <button
            onClick={() => { alert('No new updates. You are on the latest Todoist clone version!'); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center space-x-2.5 transition text-left"
          >
            <Gift className="w-4 h-4 text-gray-400" />
            <span className="font-medium text-gray-700">What's new</span>
          </button>
        </div>

        <div className="border-t border-gray-100 my-1"></div>

        {/* Pro Switch */}
        <div className="py-1">
          <button
            onClick={() => { alert('This is a demo. You already have all access for free!'); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-orange-50/50 flex items-center space-x-2.5 transition text-left group"
          >
            <Sparkles className="w-4 h-4 text-orange-500 group-hover:animate-bounce" />
            <span className="font-semibold text-orange-600">Try Pro for free</span>
          </button>
        </div>

        <div className="border-t border-gray-100 my-1"></div>

        {/* Sync and Logout */}
        <div className="py-1">
          {/* Sync status */}
          <div className="px-3.5 py-2 hover:bg-gray-50 flex items-center justify-between transition">
            <div className="flex items-center space-x-2.5 text-gray-500">
              <RefreshCw className="w-3.5 h-3.5 text-gray-400 animate-spin-slow" />
              <span className="font-medium">Sync</span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium">Just now</span>
          </div>

          {/* Log out */}
          <button
            onClick={() => { onLogout(); onClose(); }}
            className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center space-x-2.5 text-red-650 transition text-left"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            <span className="font-semibold text-gray-700">Log out</span>
          </button>
        </div>

        <div className="border-t border-gray-100 my-1"></div>

        {/* Footer Changelog details */}
        <div className="px-3.5 py-1.5 flex justify-between items-center text-[10px] text-gray-400 font-medium">
          <span>v10662</span>
          <button onClick={() => alert('Changelog v1.0: High-fidelity templates configured.')} className="hover:underline">
            Changelog
          </button>
        </div>

      </div>
    </>
  );
}
