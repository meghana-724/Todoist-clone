import React, { useState, useEffect, useRef } from 'react';
import { Search, Calendar, Inbox, LayoutGrid, Home, Tag, ChevronRight } from 'lucide-react';

export default function CommandPalette({
  isOpen,
  onClose,
  onNavigate, // callback to route to active view, e.g. onNavigate('today')
  tasks = [],
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const paletteRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      // Autofocus input
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Define static commands
  const navigationCommands = [
    { id: 'today', title: 'Today', section: 'Recently viewed', icon: Calendar, shortcutText: '' },
    { id: 'upcoming', title: 'Upcoming', section: 'Recently viewed', icon: LayoutGrid, shortcutText: '' },
    { id: 'inbox', title: 'Inbox', section: 'Recently viewed', icon: Inbox, shortcutText: '' },
    
    { id: 'today', title: 'Go to Today', section: 'Navigation', icon: Calendar, shortcutText: 'G then T' },
    { id: 'inbox', title: 'Go to Inbox', section: 'Navigation', icon: Inbox, shortcutText: 'G then I' },
    { id: 'upcoming', title: 'Go to Upcoming', section: 'Navigation', icon: LayoutGrid, shortcutText: 'G then U' },
    { id: 'filters-labels', title: 'Go to Filters & Labels', section: 'Navigation', icon: Tag, shortcutText: 'G then V' },
  ];

  // Filter commands and active tasks matching the query
  const getFilteredItems = () => {
    const activeTasks = tasks.filter(t => !t.is_completed);
    
    if (!query.trim()) {
      return navigationCommands;
    }

    const q = query.toLowerCase();
    
    // Filter static commands
    const filteredCommands = navigationCommands.filter(
      c => c.title.toLowerCase().includes(q) || c.section.toLowerCase().includes(q)
    );

    // Filter tasks
    const filteredTasks = activeTasks
      .filter(t => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q)))
      .slice(0, 5)
      .map(t => ({
        id: `task-${t.id}`,
        title: `Search result: "${t.title}"`,
        section: 'Matching Tasks',
        icon: Search,
        shortcutText: 'Enter to view',
        taskData: t
      }));

    return [...filteredCommands, ...filteredTasks];
  };

  const filteredItems = getFilteredItems();

  // Keyboard navigation logic
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems.length > 0 && selectedIndex < filteredItems.length) {
          handleSelect(filteredItems[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex]);

  const handleSelect = (item) => {
    if (item.taskData) {
      // It's a task. Open parent context or view search query
      onNavigate(item.taskData.due_date ? 'today' : 'inbox');
    } else {
      onNavigate(item.id);
    }
    onClose();
  };

  if (!isOpen) return null;

  // Group filtered items by section to render headers
  const sections = {};
  filteredItems.forEach((item, index) => {
    if (!sections[item.section]) {
      sections[item.section] = [];
    }
    sections[item.section].push({ ...item, globalIndex: index });
  });

  return (
    <div className="fixed inset-0 bg-gray-400/30 z-50 flex items-start justify-center pt-24 px-4">
      {/* Click outside to close */}
      <div className="fixed inset-0" onClick={onClose} />

      <div 
        ref={paletteRef}
        className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-gray-150 overflow-hidden z-50 flex flex-col max-h-[500px]"
      >
        {/* Search Input block */}
        <div className="flex items-center px-4 py-3.5 border-b border-gray-150 space-x-3 bg-gray-50/50">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            placeholder="Search or type a command..."
            className="w-full bg-transparent text-sm placeholder-gray-400 focus:outline-none font-medium text-gray-800"
          />
          <span className="text-[10px] bg-gray-200 border border-gray-300 text-gray-500 font-bold px-1.5 py-0.5 rounded shadow-sm">
            Ctrl K
          </span>
        </div>

        {/* Results list */}
        <div className="overflow-y-auto p-2 flex-1 scrollbar-thin">
          {filteredItems.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8 italic font-semibold">
              No navigation commands or matching tasks found.
            </p>
          ) : (
            Object.entries(sections).map(([sectionName, items]) => (
              <div key={sectionName} className="mb-3">
                {/* Section Header */}
                <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 px-3 py-1 mb-1">
                  {sectionName}
                </h4>

                {/* Items */}
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const isSelected = item.globalIndex === selectedIndex;
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.globalIndex}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(item.globalIndex)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition ${
                          isSelected 
                            ? 'bg-todoist-hover text-todoist-red font-bold' 
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <Icon className={`w-4.5 h-4.5 ${isSelected ? 'text-todoist-red' : 'text-gray-400'}`} />
                          <span className="truncate max-w-[320px]">{item.title}</span>
                        </div>
                        {item.shortcutText && (
                          <span className="text-[10px] text-gray-400 font-bold tracking-wider">
                            {item.shortcutText}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer controls guide */}
        <div className="bg-gray-50 px-4 py-2 border-t border-gray-150 text-[10px] text-gray-400 flex justify-between font-medium">
          <span>Use <kbd className="font-bold">↑↓</kbd> to navigate, <kbd className="font-bold">Enter</kbd> to select</span>
          <span>Press <kbd className="font-bold">Esc</kbd> to close</span>
        </div>

      </div>
    </div>
  );
}
