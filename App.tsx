
import React, { useState } from 'react';
import { AppView } from './types';
import Navbar from './components/Navbar';
import Home from './components/Home';
import SpeakingLab from './components/SpeakingLab';
import PracticeZone from './components/PracticeZone';
import ImageDescriber from './components/ImageDescriber';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);

  const renderView = () => {
    switch (currentView) {
      case AppView.HOME:
        return <Home onNavigate={setCurrentView} />;
      case AppView.SPEAKING_LAB:
        return <SpeakingLab />;
      case AppView.PRACTICE_ZONE:
        return <PracticeZone />;
      case AppView.VISUAL_DESCRIBER:
        return <ImageDescriber />;
      default:
        return <Home onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden">
      <Navbar currentView={currentView} setView={setCurrentView} />
      <main className="flex-grow">
        {renderView()}
      </main>
      <footer className="bg-slate-900 text-white py-12 px-4 text-center">
        <div className="max-w-6xl mx-auto">
          <p className="font-serif text-3xl mb-4">Del Mar School of English</p>
          <p className="text-slate-400 text-lg mb-8 max-w-lg mx-auto">Empowering students through the waves of language, one conversation at a time.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-left border-t border-slate-800 pt-8 mb-8">
            <div>
              <h4 className="font-bold mb-4 text-slate-200">School</h4>
              <ul className="text-sm text-slate-500 space-y-2">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Our Method</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Courses</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Teachers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-slate-200">Resources</h4>
              <ul className="text-sm text-slate-500 space-y-2">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Student Blog</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Grammar Guides</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Vocabulary lists</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-slate-200">Support</h4>
              <ul className="text-sm text-slate-500 space-y-2">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-slate-200">Legal</h4>
              <ul className="text-sm text-slate-500 space-y-2">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Cookies</a></li>
              </ul>
            </div>
          </div>
          <p className="text-xs text-slate-600">© 2024 Del Mar School of English. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
