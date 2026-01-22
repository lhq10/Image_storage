
import React from 'react';
import { motion } from 'framer-motion';
import { Hand, Camera, Grid, Globe, Info } from 'lucide-react';

interface HeaderProps {
  onUploadClick: () => void;
  viewMode: 'sphere' | 'galleries';
  onViewChange: (mode: 'sphere' | 'galleries') => void;
  isGestureActive: boolean;
  onToggleGesture: () => void;
}

const Header: React.FC<HeaderProps> = ({ onUploadClick, viewMode, onViewChange, isGestureActive, onToggleGesture }) => {
  return (
    <header className="fixed top-0 left-0 w-full z-50 px-6 py-6 flex items-center justify-between backdrop-blur-md border-b border-white/5 bg-background-dark/20">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => onViewChange('sphere')}>
        <div className="w-6 h-6 text-primary">
          <Globe className="w-full h-full" />
        </div>
        <h1 className="text-lg font-bold tracking-tight hidden sm:block">Ethereal Moments</h1>
      </div>
      
      <nav className="flex items-center gap-4 md:gap-10">
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => onViewChange('sphere')}
            className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${viewMode === 'sphere' ? 'bg-primary text-background-dark' : 'text-white/40 hover:text-white'}`}
          >
            <Globe className="w-3 h-3" />
            <span className="hidden md:inline">Sphere</span>
          </button>
          <button 
            onClick={() => onViewChange('galleries')}
            className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${viewMode === 'galleries' ? 'bg-primary text-background-dark' : 'text-white/40 hover:text-white'}`}
          >
            <Grid className="w-3 h-3" />
            <span className="hidden md:inline">Gallery</span>
          </button>
        </div>

        <button 
          onClick={onToggleGesture}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${isGestureActive ? 'bg-primary/20 border-primary text-primary' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}`}
        >
          <Hand className={`w-4 h-4 ${isGestureActive ? 'animate-bounce' : ''}`} />
          <span className="text-[10px] font-black uppercase tracking-widest hidden lg:inline">
            {isGestureActive ? 'Gesture: ON' : 'Gesture Control'}
          </span>
        </button>

        <button 
          onClick={onUploadClick}
          className="bg-white/10 border border-white/10 text-white text-[9px] font-black px-4 py-2.5 rounded-xl hover:bg-white/20 transition-all uppercase tracking-[0.3em]"
        >
          Upload
        </button>
      </nav>

      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-primary/40 shadow-[0_0_15px_rgba(19,182,236,0.2)]" style={{ backgroundImage: `url('https://picsum.photos/id/64/100/100')` }}></div>
      </div>
    </header>
  );
};

export default Header;
