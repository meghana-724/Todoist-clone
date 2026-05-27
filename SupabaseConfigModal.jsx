import React, { useState } from 'react';
import { databaseService } from '../lib/database';
import { X, CheckCircle, Database, HelpCircle, Copy, Check } from 'lucide-react';

export default function SupabaseConfigModal({ isOpen, onClose }) {
  const saved = databaseService.getSavedConfig();
  const [url, setUrl] = useState(saved.url);
  const [key, setKey] = useState(saved.key);
  const [copied, setCopied] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const isSupabase = databaseService.getDbMode() === 'supabase';

  const handleSave = (e) => {
    e.preventDefault();
    const res = databaseService.configureSupabase(url, key);
    if (!res.success) {
      alert('Error initializing Supabase client: ' + res.error);
    }
  };

  const handleClear = () => {
    databaseService.configureSupabase('', '');
  };

  const handleResetLocal = () => {
    if (confirm('Are you sure you want to reset all mock data to the initial state? This will clear local changes.')) {
      databaseService.resetToMockData();
    }
  };

  const sqlCode = `-- Run this in your Supabase SQL Editor:

-- 1. Create Projects Table
create table projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  color text,
  created_at timestamp with time zone default now()
);

-- 2. Create Tasks Table
create table tasks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  is_completed boolean default false,
  priority integer default 4,
  due_date date,
  project_id uuid references projects(id) on delete set null,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- 3. Create Labels Table
create table labels (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  color text,
  created_at timestamp with time zone default now()
);

-- 4. Create Task Labels Junction Table
create table task_labels (
  task_id uuid references tasks(id) on delete cascade,
  label_id uuid references labels(id) on delete cascade,
  primary key (task_id, label_id)
);

-- Enable Row Level Security (RLS) or add policies if needed. 
-- For a quick demo, you can disable RLS or allow all public reads/writes.
alter table projects enable row level security;
alter table tasks enable row level security;
alter table labels enable row level security;
alter table task_labels enable row level security;

create policy "Public Access Projects" on projects for all using (true) with check (true);
create policy "Public Access Tasks" on tasks for all using (true) with check (true);
create policy "Public Access Labels" on labels for all using (true) with check (true);
create policy "Public Access Task Labels" on task_labels for all using (true) with check (true);
`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-400/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-todoist-red" />
            <h2 className="text-lg font-bold text-gray-800">Database Connection Settings</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Status Indicator */}
          <div className={`p-4 rounded-lg flex items-start space-x-3 ${isSupabase ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'}`}>
            {isSupabase ? (
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            ) : (
              <HelpCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            )}
            <div>
              <p className="font-semibold text-gray-800">
                Current Mode: {isSupabase ? 'Supabase Database Connected' : 'Local Storage Fallback'}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {isSupabase 
                  ? 'Your app is syncing directly to your cloud Supabase database.' 
                  : 'You are using local storage simulation. All data is saved on your device. Enter your Supabase credentials below to connect to a real database.'}
              </p>
              {!isSupabase && (
                <button 
                  onClick={handleResetLocal} 
                  className="mt-2 text-xs text-orange-700 underline font-medium hover:text-orange-900"
                >
                  Reset mock tasks & projects to screenshot default
                </button>
              )}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                Supabase API URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-project.supabase.co"
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-todoist-red focus:border-transparent text-sm"
                required={!!key}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                Supabase Anon API Key
              </label>
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-todoist-red focus:border-transparent text-sm"
                required={!!url}
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="submit"
                className="flex-1 bg-todoist-red hover:bg-todoist-darkRed text-white font-medium py-2 rounded-md transition text-sm shadow-sm"
              >
                Save and Connect (Reloads Page)
              </button>
              {isSupabase && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-md transition text-sm"
                >
                  Disconnect
                </button>
              )}
            </div>
          </form>

          {/* SQL Setup Instructions */}
          <div className="border-t border-gray-100 pt-4">
            <button
              onClick={() => setShowSql(!showSql)}
              className="flex justify-between items-center w-full text-left text-sm font-semibold text-gray-700 hover:text-todoist-red transition"
            >
              <span>{showSql ? 'Hide' : 'Show'} Database SQL Schema Setup</span>
              <span className="text-xs text-gray-400 font-normal">Click to toggle</span>
            </button>

            {showSql && (
              <div className="mt-3 relative">
                <button
                  onClick={copySql}
                  className="absolute right-2 top-2 p-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded transition shadow-md flex items-center space-x-1 text-xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy SQL'}</span>
                </button>
                <pre className="bg-gray-900 text-gray-100 text-xs p-4 rounded-md overflow-x-auto max-h-48 font-mono leading-relaxed">
                  {sqlCode}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition font-medium text-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
