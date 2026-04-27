import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, VolumeX, Volume2, Music2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Using SoundHelix for reliable, safe dummy music tracks that sound like generated loops
const TRACKS = [
  {
    id: 1,
    title: "Neural Network Override",
    artist: "AI-Gen Alpha",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "Quantum Computation",
    artist: "AI-Gen Beta",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    id: 3,
    title: "Binary Sunset",
    artist: "AI-Gen Gamma",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    // When track changes, if we were playing, play the new one
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [currentTrackIndex]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const current = audioRef.current.currentTime;
    const total = audioRef.current.duration;
    setProgress((current / total) * 100 || 0);
  };

  const handleTrackEnd = () => {
    skipForward();
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return "0:00";
    const m = Math.floor(timeInSeconds / 60);
    const s = Math.floor(timeInSeconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-24 bg-[#0a0a0a] border-t border-[#1a1a1a] px-8 items-center justify-between relative overflow-hidden z-20">
      
      {/* Background Visualizer glow effect when playing */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00f3ff]/10 to-transparent w-full pointer-events-none"
            style={{
              backgroundSize: '200% 100%',
              animation: 'gradientMove 3s linear infinite'
            }}
          />
        )}
      </AnimatePresence>

      {/* Track Info */}
      <div className="flex items-center gap-4 w-1/3 min-w-0 z-10">
        <div className="relative group w-12 h-12 bg-gradient-to-br from-[#bc13fe] to-black rounded overflow-hidden flex items-center justify-center shrink-0">
          <Music2 className={`w-6 h-6 text-[#bc13fe] opacity-50 ${isPlaying ? 'animate-pulse' : ''}`} />
          {isPlaying && (
            <div className="absolute bottom-1 flex gap-[2px] h-3 items-end">
              {[1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-[#bc13fe]"
                  animate={{ height: ["20%", "100%", "40%", "80%", "20%"] }}
                  transition={{ repeat: Infinity, duration: 0.5 + (i * 0.1), ease: "linear" }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col min-w-0">
          <h3 className="text-sm font-bold text-white tracking-wide truncate">
            {currentTrack.title}
          </h3>
          <p className="text-xs text-slate-400 truncate">
            {currentTrack.artist}
          </p>
        </div>
      </div>

      {/* Controls & Progress */}
      <div className="flex-1 flex flex-col items-center gap-2 z-10">
        <div className="flex items-center gap-8">
          <button 
            onClick={skipBack}
            className="text-slate-400 hover:text-white transition-colors focus:outline-none"
          >
            <SkipBack className="w-5 h-5" fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-all focus:outline-none"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" fill="currentColor" />
            ) : (
              <Play className="w-6 h-6 ml-1" fill="currentColor" />
            )}
          </button>

          <button 
            onClick={skipForward}
            className="text-slate-400 hover:text-white transition-colors focus:outline-none"
          >
            <SkipForward className="w-5 h-5" fill="currentColor" />
          </button>
        </div>

        <div className="w-full max-w-md flex items-center gap-3">
          <span className="font-mono text-[10px] text-slate-500 w-8 text-right">
            {audioRef.current ? formatTime(audioRef.current.currentTime) : "0:00"}
          </span>
          <div className="flex-1 h-1 bg-[#1a1a1a] rounded-full overflow-hidden relative cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = (e.clientX - rect.left) / rect.width;
              if (audioRef.current) {
                audioRef.current.currentTime = percent * audioRef.current.duration;
              }
            }}
          >
            <div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#00f3ff] to-[#bc13fe] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-slate-500 w-8">
            {audioRef.current && !isNaN(audioRef.current.duration) ? formatTime(audioRef.current.duration) : "0:00"}
          </span>
        </div>
      </div>

      {/* Volume */}
      <div className="flex items-center justify-end gap-2 w-1/3 z-10 hidden sm:flex">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="text-slate-500 hover:text-white transition-colors focus:outline-none"
        >
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div 
          className="w-24 h-1 bg-[#1a1a1a] rounded-full overflow-hidden relative cursor-pointer group"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            setVolume(percent);
            setIsMuted(false);
          }}
        >
          <div 
            className="absolute top-0 left-0 h-full bg-slate-500 group-hover:bg-slate-400 transition-colors"
            style={{ width: `${isMuted ? 0 : volume * 100}%` }}
          />
        </div>
      </div>

      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
    </div>
  );
}
