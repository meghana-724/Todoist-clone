import React, { useState } from 'react';
import { X } from 'lucide-react';

const COLORS = [
  { name: 'Red', value: '#db4c3f' },
  { name: 'Orange', value: '#ff9a00' },
  { name: 'Yellow', value: '#fad02c' },
  { name: 'Green', value: '#3fdb7f' },
  { name: 'Blue', value: '#3f9bdb' },
  { name: 'Purple', value: '#9b59b6' },
  { name: 'Pink', value: '#ff8a9a' },
  { name: 'Grey', value: '#888888' },
];

export default function ProjectModal({ isOpen, onClose, onCreateProject }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#db4c3f');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateProject(name.trim(), color);
    setName('');
    setColor('#db4c3f');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-400/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Add project</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shopping List"
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-todoist-red focus:border-todoist-red text-sm"
                required
                maxLength={40}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Color
              </label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c.value)}
                    title={c.name}
                    className={`w-7 h-7 rounded-full border-2 transition-transform duration-100 ${
                      color === c.value 
                        ? 'border-gray-900 scale-110 shadow-sm' 
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-md transition font-medium text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-todoist-red hover:bg-todoist-darkRed text-white rounded-md transition font-semibold text-sm shadow-sm"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
