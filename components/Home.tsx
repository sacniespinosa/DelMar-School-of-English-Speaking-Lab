
import React from 'react';
import { AppView } from '../types';

interface HomeProps {
  onNavigate: (view: AppView) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center bg-slate-900 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&q=80&w=1600&h=900" 
          alt="American Coastal Scene - Golden Gate" 
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/80"></div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-block px-4 py-1.5 bg-blue-600/20 backdrop-blur-md border border-blue-400/30 rounded-full text-blue-200 text-sm font-semibold mb-6 tracking-wider uppercase">
            Your American English Journey Starts Here
          </div>
          <h1 className="text-5xl md:text-7xl font-serif text-white mb-6 drop-shadow-lg">
            Master English with the Flow of the Sea
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Experience the best American-style tutoring. Practice speaking, writing, and understanding English with our advanced coastal AI tutors.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => onNavigate(AppView.SPEAKING_LAB)}
              className="px-8 py-4 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-500 transition-all shadow-xl hover:shadow-blue-500/40 transform hover:-translate-y-1"
            >
              Start Speaking Now
            </button>
            <button 
              onClick={() => onNavigate(AppView.PRACTICE_ZONE)}
              className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border border-white/30 rounded-full font-bold hover:bg-white/20 transition-all shadow-lg transform hover:-translate-y-1"
            >
              Explore Exercises
            </button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-blue-600 font-bold tracking-widest uppercase text-sm">Interactive Learning</span>
          <h2 className="text-4xl font-serif text-slate-900 mt-2 mb-4">Choose Your Practice Mode</h2>
          <div className="w-20 h-1.5 bg-blue-600 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            title="Speaking Lab"
            description="Real-time voice conversations with an American-accented AI tutor. Improve your pronunciation and fluency in a safe environment."
            icon="🎙️"
            onClick={() => onNavigate(AppView.SPEAKING_LAB)}
            color="bg-white"
          />
          <FeatureCard 
            title="Practice Zone"
            description="Focused exercises on grammar, vocabulary, and common scenarios. Get instant feedback on your writing from our experts."
            icon="✍️"
            onClick={() => onNavigate(AppView.PRACTICE_ZONE)}
            color="bg-white"
          />
          <FeatureCard 
            title="Visual Describer"
            description="Describe generated images of American cities and landscapes to expand your descriptive vocabulary and creative thinking."
            icon="🖼️"
            onClick={() => onNavigate(AppView.VISUAL_DESCRIBER)}
            color="bg-white"
          />
        </div>
      </section>

      {/* Stats/Social Proof */}
      <section className="bg-slate-900 py-20 px-4 text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          <div>
            <p className="text-5xl font-bold text-blue-500 mb-2">24/7</p>
            <p className="text-slate-400 uppercase text-xs tracking-[0.2em] font-semibold">Native Access</p>
          </div>
          <div>
            <p className="text-5xl font-bold text-blue-500 mb-2">100%</p>
            <p className="text-slate-400 uppercase text-xs tracking-[0.2em] font-semibold">Free for Students</p>
          </div>
          <div>
            <p className="text-5xl font-bold text-blue-500 mb-2">AI</p>
            <p className="text-slate-400 uppercase text-xs tracking-[0.2em] font-semibold">Native Support</p>
          </div>
          <div>
            <p className="text-5xl font-bold text-blue-500 mb-2">USA</p>
            <p className="text-slate-400 uppercase text-xs tracking-[0.2em] font-semibold">Standard Accent</p>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard: React.FC<{ title: string; description: string; icon: string; onClick: () => void; color: string }> = ({ title, description, icon, onClick, color }) => (
  <div 
    onClick={onClick}
    className={`${color} p-10 rounded-3xl border border-slate-100 hover:border-blue-200 cursor-pointer transition-all transform hover:-translate-y-2 shadow-sm hover:shadow-xl group`}
  >
    <div className="text-5xl mb-6 group-hover:scale-110 transition-transform inline-block drop-shadow-sm">{icon}</div>
    <h3 className="text-2xl font-bold text-slate-900 mb-4">{title}</h3>
    <p className="text-slate-600 leading-relaxed mb-8">{description}</p>
    <span className="text-blue-600 font-bold group-hover:underline flex items-center tracking-tight">
      Try it now <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
    </span>
  </div>
);

export default Home;
