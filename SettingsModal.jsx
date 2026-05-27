import React, { useState } from 'react';
import { X, Search, Settings, CreditCard, Palette, LayoutGrid, Plus, Award, Clock, Bell, Cloud, Link, Calendar, ToggleLeft, ToggleRight } from 'lucide-react';

const TABS = [
  { id: 'account', name: 'Account', icon: Settings },
  { id: 'general', name: 'General', icon: Settings },
  { id: 'subscription', name: 'Subscription', icon: CreditCard },
  { id: 'theme', name: 'Theme', icon: Palette },
  { id: 'sidebar', name: 'Sidebar', icon: LayoutGrid },
  { id: 'quickadd', name: 'Quick Add', icon: Plus },
  { id: 'productivity', name: 'Productivity', icon: Award },
  { id: 'reminders', name: 'Reminders', icon: Clock },
  { id: 'notifications', name: 'Notifications', icon: Bell },
  { id: 'backups', name: 'Backups', icon: Cloud },
  { id: 'integrations', name: 'Integrations', icon: Link },
  { id: 'calendars', name: 'Calendars', icon: Calendar },
];

export default function SettingsModal({
  isOpen,
  onClose,
  currentUser = null,
  onUpdateUsername, // callback to update current username state
  onOpenTeamModal,
}) {
  const [activeTab, setActiveTab] = useState('account');
  const [username, setUsername] = useState(currentUser?.email ? currentUser.email.split('@')[0] : 'Meghana');
  const [tfaEnabled, setTfaEnabled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (onUpdateUsername) {
      onUpdateUsername(username);
    }
    alert('Account details updated successfully!');
    onClose();
  };

  if (!isOpen) return null;

  // Filter tabs based on search query
  const filteredTabs = TABS.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="fixed inset-0 bg-gray-400/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full shadow-2xl overflow-hidden flex h-[80vh]">
        
        {/* 1. Left Sidebar Settings Navigation */}
        <aside className="w-60 border-r border-gray-150 flex flex-col bg-gray-50/50 flex-shrink-0">
          
          {/* Header Search Box */}
          <div className="p-4 border-b border-gray-150">
            <h3 className="font-bold text-gray-800 text-sm mb-3">Settings</h3>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-todoist-red text-xs bg-white"
              />
            </div>
          </div>

          {/* List of Tabs */}
          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {filteredTabs.map(t => {
              const isActive = t.id === activeTab;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-semibold transition text-left ${
                    isActive 
                      ? 'bg-red-50 text-todoist-red font-bold' 
                      : 'text-gray-600 hover:bg-gray-100/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-todoist-red' : 'text-gray-400'}`} />
                  <span>{t.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Footer team onboard option */}
          <div className="p-3 border-t border-gray-150 bg-white">
            <button
              onClick={() => { onOpenTeamModal(); onClose(); }}
              className="w-full flex items-center space-x-2 p-2 hover:bg-gray-50 rounded-md transition text-xs font-semibold text-todoist-red border border-dashed border-red-200"
            >
              <Plus className="w-4 h-4" />
              <span>Add team</span>
            </button>
          </div>
        </aside>

        {/* 2. Right Main Settings Panel */}
        <main className="flex-1 overflow-y-auto p-8 relative bg-white flex flex-col">
          {/* Close button top right */}
          <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition">
            <X className="w-5 h-5" />
          </button>

          {activeTab === 'account' ? (
            /* ACCOUNT PANEL SCREEN (High-fidelity Screenshot 3 details) */
            <form onSubmit={handleSave} className="space-y-6 max-w-xl flex-grow">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Account</h2>
                <div className="border-t border-gray-100 my-2"></div>
              </div>

              {/* Plan info */}
              <div className="flex justify-between items-center bg-gray-50 p-4 border border-gray-200/50 rounded-lg">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Plan</p>
                  <p className="font-bold text-gray-800 text-sm mt-0.5">Beginner</p>
                </div>
                <button
                  type="button"
                  onClick={() => alert('Manage plan is a visual mockup.')}
                  className="px-3 py-1.5 border border-gray-200 hover:bg-gray-100 rounded text-xs font-bold text-gray-700 bg-white transition shadow-sm"
                >
                  Manage plan
                </button>
              </div>

              {/* Photo section */}
              <div className="space-y-2">
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Photo</p>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full bg-red-100 border border-gray-200 flex items-center justify-center font-bold text-xl text-todoist-red">
                    M
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => alert('Photo upload requires real file integration. This avatar circle "M" represents your account!')}
                      className="px-3 py-1.5 border border-gray-200 hover:bg-gray-100 rounded text-xs font-bold text-gray-700 bg-white transition"
                    >
                      Upload photo
                    </button>
                    <p className="text-[10px] text-gray-400 font-medium">Pick a photo up to 4MB. Your avatar photo will be public.</p>
                  </div>
                </div>
              </div>

              {/* Name field */}
              <div>
                <label className="block text-[10px] text-gray-400 uppercase font-black tracking-wider mb-1">
                  Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-todoist-red text-sm"
                    maxLength={40}
                    required
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-gray-400 font-medium">
                    {username.length}/255
                  </span>
                </div>
              </div>

              {/* Email details */}
              <div className="space-y-1.5">
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Email</p>
                <p className="text-sm font-semibold text-gray-700">{currentUser?.email || 'meghanatejas07@gmail.com'}</p>
                <button
                  type="button"
                  onClick={() => alert('To edit email, please connect to a real Supabase Auth settings endpoint.')}
                  className="px-3 py-1.5 border border-gray-200 hover:bg-gray-100 rounded text-xs font-bold text-gray-700 bg-white transition shadow-sm"
                >
                  Change email
                </button>
              </div>

              {/* Password details */}
              <div className="space-y-1.5">
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Password</p>
                <button
                  type="button"
                  onClick={() => alert('To modify password, please connect to Supabase Auth settings endpoint.')}
                  className="px-3 py-1.5 border border-gray-200 hover:bg-gray-100 rounded text-xs font-bold text-gray-700 bg-white transition shadow-sm"
                >
                  Add password
                </button>
              </div>

              {/* 2FA Toggle switch */}
              <div className="flex justify-between items-center py-2">
                <div>
                  <p className="text-xs font-semibold text-gray-700">Two-factor authentication</p>
                  <p className="text-[10px] text-gray-400 font-medium mt-0.5">Protect your workspace with another layer of authentication.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTfaEnabled(!tfaEnabled)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  {tfaEnabled ? (
                    <ToggleRight className="w-8 h-8 text-todoist-red" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-gray-300" />
                  )}
                </button>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-md transition font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-todoist-red hover:bg-todoist-darkRed text-white rounded-md transition font-bold text-xs shadow-sm"
                >
                  Save changes
                </button>
              </div>
            </form>
          ) : (
            /* OTHER SETTINGS MOCK PANELS */
            <div className="flex-grow flex flex-col justify-center items-center text-center max-w-md mx-auto">
              <Settings className="w-12 h-12 text-gray-200 mb-2" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                {activeTab} Settings
              </h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                This panel is a high-fidelity visual mockup styled exactly to the original settings. All active features are operational in the **Account** tab!
              </p>
              <button
                onClick={() => setActiveTab('account')}
                className="mt-4 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-bold transition"
              >
                Go to Account Tab
              </button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
