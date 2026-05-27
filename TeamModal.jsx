import React, { useState } from 'react';
import { X, Check } from 'lucide-react';

export default function TeamModal({ isOpen, onClose }) {
  const [teamName, setTeamName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    alert(`Team "${teamName.trim()}" created successfully (Visual Onboarding mockup)!`);
    setTeamName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-400/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col md:flex-row relative max-h-[90vh]">
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 1. Left Form Panel */}
        <div className="md:w-1/2 p-8 flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col justify-center">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Create your team</h2>
              <p className="text-xs text-gray-500 font-medium mt-1">Empower your teammates with Todoist.</p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider">
                Team name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={teamName}
                  onChange={e => setTeamName(e.target.value)}
                  placeholder="The name of your team or company"
                  maxLength={120}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-todoist-red text-sm"
                  required
                />
                <span className="absolute right-3 top-2 text-[10px] text-gray-400 font-medium">
                  {teamName.length}/120
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!teamName.trim()}
              className={`w-full py-2.5 rounded-md font-bold text-xs text-white transition-all shadow-md ${
                teamName.trim()
                  ? 'bg-todoist-red hover:bg-todoist-darkRed active:scale-[0.98]'
                  : 'bg-red-300 cursor-not-allowed'
              }`}
            >
              Continue
            </button>
          </form>

          {/* Terms Footer */}
          <div className="text-[10px] text-gray-400 font-medium mt-8 leading-relaxed">
            By creating a team, you agree to our <button onClick={() => alert('Terms of Service agreement')} className="underline">Terms of Service</button>. Each team in Todoist is billed separately.
          </div>
        </div>

        {/* 2. Right Benefit Panel (High fidelity details from Screenshot 5) */}
        <div className="md:w-1/2 bg-gray-50/50 p-8 border-l border-gray-100 flex flex-col justify-between items-center text-center">
          
          {/* Custom vector illustration details */}
          <div className="w-56 h-36 relative mb-6">
            <svg viewBox="0 0 200 120" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Graphic background paths */}
              <path d="M20 90c30-20 60 10 90-10s40-30 70-10" stroke="#f1f5f9" strokeWidth="4" strokeLinecap="round" />
              {/* Floating avatar nodes */}
              <circle cx="40" cy="50" r="12" fill="#ffedd5" />
              <circle cx="40" cy="50" r="4" fill="#f97316" />
              
              <circle cx="160" cy="40" r="14" fill="#dbeafe" />
              <circle cx="160" cy="40" r="5" fill="#3b82f6" />
              
              {/* Center Work avatar */}
              <rect x="85" y="30" width="30" height="30" rx="8" fill="#d1fae5" />
              <circle cx="100" cy="45" r="6" fill="#10b981" />
              
              {/* Connecting dashed links */}
              <path d="M52 50h33" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M115 42h31" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
          </div>

          <div className="w-full text-left space-y-4 flex-1">
            <h3 className="text-sm font-bold text-gray-800">Team productivity, made simple</h3>
            
            {/* Checklist of original bullet benefits */}
            <ul className="space-y-2 text-xs font-semibold text-gray-600">
              <li className="flex items-center space-x-2.5">
                <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>A shared team</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Task and project collaboration</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Centralized access and billing</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Team and project activity trends</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Shared project templates</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>All personal productivity tools</span>
              </li>
            </ul>
          </div>

          {/* Corporate logo links */}
          <div className="w-full flex items-center justify-between border-t border-gray-100 pt-4 mt-4 text-[10px] text-gray-400 font-black tracking-widest">
            <span>IRON CLAD</span>
            <span>SOLAREFF</span>
          </div>

        </div>

      </div>
    </div>
  );
}
