import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, Play, RotateCcw, AlertTriangle } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 60;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    // Ensure food doesn't spawn on the snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (!isOnSnake) break;
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // Refs for state that's accessed inside intervals/event listeners
  const directionRef = useRef<Point>(direction);
  const isPlayingRef = useRef(isPlaying);
  const isGameOverRef = useRef(isGameOver);

  useEffect(() => {
    directionRef.current = direction;
    isPlayingRef.current = isPlaying;
    isGameOverRef.current = isGameOver;
  }, [direction, isPlaying, isGameOver]);

  const startGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    directionRef.current = { x: 0, y: -1 };
    setScore(0);
    setIsGameOver(false);
    setIsPlaying(true);
    setFood(generateFood([{ x: 10, y: 10 }]));
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (!isPlayingRef.current || isGameOverRef.current) {
      if (e.key === ' ' || e.key === 'Enter') {
        startGame();
      }
      return;
    }

    const { x, y } = directionRef.current;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    // Increase speed slightly as score goes up
    const currentSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - Math.floor(score / 5) * 5);

    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        // Wall Collision
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          return prev;
        }

        // Self Collision
        if (prev.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Food Collision
        setFood(currentFood => {
          if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
            setScore(s => {
              const newScore = s + 10;
              if (newScore > highScore) setHighScore(newScore);
              return newScore;
            });
            return generateFood(newSnake);
          }
          newSnake.pop(); // Remove tail if no food eaten
          return currentFood;
        });

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, currentSpeed);
    return () => clearInterval(intervalId);
  }, [isPlaying, isGameOver, score, highScore]);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      {/* Score Header */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-[#bc13fe] opacity-70">Current Score</span>
          <span className="text-2xl font-mono leading-none font-bold">{score.toString().padStart(4, '0')}</span>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-widest text-[#00f3ff] opacity-70">High Score</span>
          <span className="text-xl font-mono leading-none">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative">
        <div 
          className="bg-[#0c0c0c] border border-[#333] rounded-sm shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
          style={{ 
            width: '400px', 
            height: '400px',
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
          }}
        >
          {/* Grid setup mimicking design */}
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#111 1px, transparent 1px), linear-gradient(90deg, #111 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          
          <div className="absolute top-4 left-4 font-mono text-[10px] text-[#333] tracking-widest uppercase z-0 pointer-events-none">
            Session-004-Active
          </div>

          {/* Render Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            const opacity = isHead ? 1 : Math.max(0.2, 1 - (index * (0.8 / snake.length)));
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className="bg-[#00f3ff] rounded-sm relative z-10"
                style={{
                  gridColumnStart: segment.x + 1,
                  gridRowStart: segment.y + 1,
                  opacity: opacity,
                  boxShadow: isHead || index < 2 ? '0 0 10px #00f3ff' : 'none'
                }}
              />
            );
          })}

          {/* Render Food */}
          <div
            className="bg-[#ff00ff] rounded-full shadow-[0_0_15px_#ff00ff] animate-pulse relative z-10"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
              transform: 'scale(0.8)'
            }}
          />
        </div>

        {/* Overlay States */}
        {(!isPlaying || isGameOver) && (
          <div className="absolute inset-0 bg-[#050505]/80 backdrop-blur-sm flex flex-col items-center justify-center border-2 border-transparent z-20">
            {isGameOver ? (
              <div className="text-center">
                <AlertTriangle className="w-12 h-12 text-[#ff00ff] mx-auto mb-4 animate-bounce" />
                <h2 className="text-3xl font-bold text-[#ff00ff] text-glow-pink mb-2 uppercase tracking-tight">System Failure</h2>
                <p className="text-slate-300 font-mono mb-6">Final Score: {score}</p>
                <button 
                  onClick={startGame}
                  className="flex items-center gap-2 mx-auto bg-transparent border border-[#00f3ff] text-[#00f3ff] px-6 py-3 rounded-md hover:bg-[#00f3ff]/10 transition-all font-mono uppercase tracking-widest outline-none text-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reboot System
                </button>
              </div>
            ) : (
              <div className="text-center">
                <button 
                  onClick={startGame}
                  className="flex items-center gap-2 mx-auto bg-[#00f3ff] text-black px-8 py-3 rounded-md hover:opacity-80 transition-all font-mono font-bold uppercase tracking-widest outline-none mb-4 text-sm shadow-[0_0_15px_rgba(0,243,255,0.4)]"
                >
                  <Play className="w-5 h-5" fill="currentColor" />
                  Initialize Routine
                </button>
                <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest">
                  Use WASD or Arrows to maneuver
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
