
import React from 'react';
import { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: AppView.HOME, label: 'Home' },
    { id: AppView.SPEAKING_LAB, label: 'Speaking Lab' },
    { id: AppView.PRACTICE_ZONE, label: 'Practice Zone' },
    { id: AppView.VISUAL_DESCRIBER, label: 'Visual Describer' },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div 
            className="flex items-center cursor-pointer" 
            onClick={() => setView(AppView.HOME)}
          >
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white mr-3">
              <span className="font-serif text-xl font-bold">DM</span>
            </div>
            <span className="font-serif text-xl font-bold text-slate-800 hidden md:block">
              Del Mar <span className="text-blue-600 font-sans text-lg font-medium">School of English</span>
            </span>
          </div>

          <div className="hidden md:flex space-x-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === item.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="md:hidden">
            <select 
              value={currentView}
              onChange={(e) => setView(e.target.value as AppView)}
              className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            >
              {navItems.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
