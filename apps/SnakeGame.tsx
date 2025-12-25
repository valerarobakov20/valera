
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('zenith_snake_highscore')) || 0);
  const [isPaused, setIsPaused] = useState(true);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = currentSnake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setGameOver(false);
    setScore(0);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + direction.x,
        y: head.y + direction.y,
      };

      // Collision Detection
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setGameOver(true);
        setIsPaused(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food Detection
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('zenith_snake_highscore', newScore.toString());
          }
          return newScore;
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': if (direction.y !== 1) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': case 's': if (direction.y !== -1) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': case 'a': if (direction.x !== 1) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': case 'd': if (direction.x !== -1) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const loop = (timestamp: number) => {
      if (!lastUpdateRef.current) lastUpdateRef.current = timestamp;
      const progress = timestamp - lastUpdateRef.current;
      
      const speed = Math.max(80, 150 - Math.floor(score / 50) * 5);

      if (progress > speed) {
        moveSnake();
        lastUpdateRef.current = timestamp;
      }
      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [moveSnake, score]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f43f5e';
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(food.x * size + size / 2, food.y * size + size / 2, size / 3, 0, Math.PI * 2);
    ctx.fill();

    // Draw Snake
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#10b981';
    snake.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#34d399' : '#10b981';
      ctx.fillRect(segment.x * size + 1, segment.y * size + 1, size - 2, size - 2);
    });

    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <div className="flex flex-col h-full bg-[#0f172a] text-white p-6 items-center select-none">
      <div className="w-full max-w-sm flex justify-between items-center mb-6">
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex-1 mr-4">
          <p className="text-xs text-emerald-400 font-bold uppercase tracking-widest mb-1">Score</p>
          <p className="text-2xl font-mono">{score}</p>
        </div>
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Trophy size={14} className="text-amber-400" />
            <p className="text-xs text-amber-400 font-bold uppercase tracking-widest">High Score</p>
          </div>
          <p className="text-2xl font-mono">{highScore}</p>
        </div>
      </div>

      <div className="relative group">
        <canvas 
          ref={canvasRef} 
          width={400} 
          height={400} 
          className="bg-black/20 rounded-xl border border-white/10 shadow-2xl"
        />
        
        {(isPaused || gameOver) && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center transition-all animate-in fade-in duration-300">
            {gameOver ? (
              <>
                <h3 className="text-4xl font-bold text-red-500 mb-2">GAME OVER</h3>
                <p className="text-white/60 mb-8">Final Score: {score}</p>
                <button 
                  onClick={resetGame}
                  className="flex items-center gap-3 bg-emerald-600 hover:bg-emerald-500 px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 active:scale-95"
                >
                  <RotateCcw size={20} />
                  Try Again
                </button>
              </>
            ) : (
              <>
                <h3 className="text-4xl font-bold mb-8">PAUSED</h3>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="flex items-center gap-3 bg-emerald-600 hover:bg-emerald-500 px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 active:scale-95"
                >
                  <Play size={20} />
                  Resume
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-4 opacity-40 text-xs font-mono uppercase tracking-widest">
        <span>WASD / Arrows to Move</span>
        <span>•</span>
        <span>Space to Pause</span>
      </div>
    </div>
  );
};

export default SnakeGame;
