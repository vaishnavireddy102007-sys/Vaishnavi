import React from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';
import { Terminal } from 'lucide-react';

export default function App() {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden relative border-4 border-[#1a1a1a] shadow-2xl bg-[#050505] text-slate-200">
      {/* Ambient Overlays */}
      <div className="pointer-events-none absolute top-0 left-0 w-full h-full shadow-[inset_0_0_150px_rgba(0,0,0,0.8)] z-[2]" />

      {/* Main App Content */}
      <main className="flex-1 flex flex-col min-h-0 z-10">
        
        {/* Header Ribbon */}
        <header className="h-16 flex items-center justify-between px-8 bg-[#0a0a0a] border-b border-[#00f3ff]/20 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-[#00f3ff] to-[#bc13fe] flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.4)]">
              <Terminal className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tighter text-white">
              SYNTH<span className="text-[#00f3ff]">SNAKE</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00f3ff] animate-pulse shadow-[0_0_8px_#00f3ff]" />
            <span className="font-mono text-[10px] text-[#00f3ff] opacity-70 tracking-widest uppercase hidden sm:inline-block">System.Online</span>
          </div>
        </header>

        {/* Game Arena / Viewport */}
        <div className="flex-1 bg-black flex items-center justify-center relative p-4 overflow-y-auto overflow-x-hidden">
          {/* Game Background Pattern */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#00f3ff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          <SnakeGame />
        </div>
      </main>

      {/* Persistent Music Player */}
      <MusicPlayer />
    </div>
  );
}
