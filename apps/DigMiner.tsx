
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Pickaxe, Heart, TrendingDown, Diamond, Zap, Flame } from 'lucide-react';

type BlockType = 'dirt' | 'stone' | 'hard_stone' | 'gold' | 'diamond' | 'lava' | 'bedrock' | 'empty';

interface Block {
  type: BlockType;
  health: number;
}

const GRID_WIDTH = 9;
const VISIBLE_HEIGHT = 12;
const TARGET_DEPTH = 200;

const DigMiner: React.FC = () => {
  const [grid, setGrid] = useState<Block[][]>([]);
  const [player, setPlayer] = useState({ x: 4, y: 0 });
  const [depth, setDepth] = useState(0);
  const [health, setHealth] = useState(100);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover' | 'victory'>('start');
  const [maxDepth, setMaxDepth] = useState(() => Number(localStorage.getItem('zenith_driller_maxdepth')) || 0);

  // Procedural generation helper
  const generateRow = useCallback((y: number): Block[] => {
    return Array.from({ length: GRID_WIDTH }, (_, x) => {
      const rand = Math.random();
      
      // Edge bedrock
      if (x === 0 || x === GRID_WIDTH - 1) return { type: 'bedrock', health: Infinity };
      
      // End game bedrock
      if (y >= TARGET_DEPTH) return { type: 'bedrock', health: Infinity };

      if (rand < 0.05) return { type: 'lava', health: 1 };
      if (rand < 0.08) return { type: 'diamond', health: 5 };
      if (rand < 0.15) return { type: 'gold', health: 3 };
      
      const stoneChance = Math.min(0.8, (y / TARGET_DEPTH) * 0.9);
      if (rand < stoneChance) {
        return y > TARGET_DEPTH / 2 
          ? { type: 'hard_stone', health: 8 } 
          : { type: 'stone', health: 4 };
      }

      return { type: 'dirt', health: 2 };
    });
  }, []);

  const initGame = () => {
    const initialGrid = Array.from({ length: VISIBLE_HEIGHT + 5 }, (_, y) => 
      y === 0 ? Array(GRID_WIDTH).fill({ type: 'empty', health: 0 }) : generateRow(y)
    );
    // Ensure starting area is clear
    for(let i=0; i<3; i++) initialGrid[0][i+3] = { type: 'empty', health: 0 };
    
    setGrid(initialGrid);
    setPlayer({ x: 4, y: 0 });
    setDepth(0);
    setHealth(100);
    setScore(0);
    setGameState('playing');
  };

  const movePlayer = useCallback((dx: number, dy: number) => {
    if (gameState !== 'playing') return;

    const newX = player.x + dx;
    const newY = player.y + dy;

    if (newX < 0 || newX >= GRID_WIDTH || newY < 0) return;

    // Check if target row exists
    setGrid(prevGrid => {
      const nextGrid = [...prevGrid];
      // Generate new rows if needed
      while (newY + VISIBLE_HEIGHT > nextGrid.length) {
        nextGrid.push(generateRow(nextGrid.length));
      }

      const targetBlock = nextGrid[newY][newX];

      if (targetBlock.type === 'empty') {
        setPlayer({ x: newX, y: newY });
        setDepth(Math.max(depth, newY));
      } else if (targetBlock.type === 'bedrock') {
        // Do nothing
      } else {
        // Digging
        const newHealth = targetBlock.health - 1;
        if (newHealth <= 0) {
          // Block destroyed
          if (targetBlock.type === 'gold') setScore(s => s + 50);
          if (targetBlock.type === 'diamond') setScore(s => s + 250);
          if (targetBlock.type === 'lava') {
            setHealth(h => {
              const nh = h - 30;
              if (nh <= 0) setGameState('gameover');
              return nh;
            });
          }
          
          nextGrid[newY][newX] = { type: 'empty', health: 0 };
          setPlayer({ x: newX, y: newY });
          setDepth(Math.max(depth, newY));
        } else {
          nextGrid[newY][newX] = { ...targetBlock, health: newHealth };
        }
      }
      return nextGrid;
    });

    if (newY >= TARGET_DEPTH - 1) {
      setGameState('victory');
    }
  }, [player, depth, gameState, generateRow]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'w', 'W'].includes(e.key)) movePlayer(0, -1);
      if (['ArrowDown', 's', 'S'].includes(e.key)) movePlayer(0, 1);
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) movePlayer(-1, 0);
      if (['ArrowRight', 'd', 'D'].includes(e.key)) movePlayer(1, 0);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  useEffect(() => {
    if (depth > maxDepth) {
      setMaxDepth(depth);
      localStorage.setItem('zenith_driller_maxdepth', depth.toString());
    }
  }, [depth, maxDepth]);

  const getBlockStyles = (type: BlockType, health: number) => {
    switch (type) {
      case 'dirt': return 'bg-amber-900/80 border-amber-800';
      case 'stone': return 'bg-zinc-600 border-zinc-500';
      case 'hard_stone': return 'bg-zinc-800 border-zinc-700 shadow-inner';
      case 'gold': return 'bg-yellow-500 border-yellow-400 animate-pulse shadow-[0_0_10px_rgba(234,179,8,0.5)]';
      case 'diamond': return 'bg-cyan-400 border-cyan-300 animate-pulse shadow-[0_0_15px_rgba(34,211,238,0.6)]';
      case 'lava': return 'bg-red-600 border-orange-500 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]';
      case 'bedrock': return 'bg-zinc-950 border-black';
      default: return 'bg-transparent border-transparent';
    }
  };

  const getBlockIcon = (type: BlockType) => {
    if (type === 'gold') return <TrendingDown size={14} className="text-yellow-200" />;
    if (type === 'diamond') return <Diamond size={14} className="text-white" />;
    if (type === 'lava') return <Flame size={14} className="text-orange-200 animate-bounce" />;
    return null;
  };

  const viewYStart = Math.max(0, player.y - 4);

  return (
    <div className="flex flex-col h-full bg-[#1a0f0a] text-white select-none overflow-hidden font-sans">
      {/* Header UI */}
      <div className="p-4 bg-black/40 backdrop-blur-md border-b border-white/10 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-amber-500 font-bold uppercase">Depth</span>
            <span className="text-xl font-mono leading-none">{depth}m</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10 mx-2" />
          <div className="flex flex-col">
            <span className="text-[10px] text-red-500 font-bold uppercase">Health</span>
            <div className="w-24 h-2 bg-zinc-800 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-red-500 transition-all duration-300" 
                style={{ width: `${health}%` }}
              />
            </div>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-cyan-400 font-bold uppercase block">Treasures</span>
          <span className="text-xl font-mono">${score}</span>
        </div>
      </div>

      {/* Game Viewport */}
      <div className="flex-1 relative overflow-hidden bg-gradient-to-b from-[#2a1a14] to-[#0a0503]">
        {gameState === 'playing' ? (
          <div 
            className="grid gap-1 p-2 transition-transform duration-200 ease-out mx-auto"
            style={{ 
              gridTemplateColumns: `repeat(${GRID_WIDTH}, 1fr)`,
              width: '100%',
              maxWidth: '360px'
            }}
          >
            {grid.slice(viewYStart, viewYStart + VISIBLE_HEIGHT).map((row, yIdx) => (
              row.map((block, xIdx) => {
                const absoluteY = viewYStart + yIdx;
                const isPlayer = player.x === xIdx && player.y === absoluteY;
                
                return (
                  <div 
                    key={`${xIdx}-${absoluteY}`}
                    className={`aspect-square rounded-sm border flex items-center justify-center relative transition-colors ${getBlockStyles(block.type, block.health)}`}
                  >
                    {getBlockIcon(block.type)}
                    {block.health > 0 && block.health < Infinity && (
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold opacity-20">
                        {block.health}
                      </span>
                    )}
                    {isPlayer && (
                      <div className="absolute inset-0 bg-blue-500/80 rounded flex items-center justify-center animate-pulse z-10 border-2 border-white/50 shadow-[0_0_10px_rgba(59,130,246,0.8)]">
                         <Pickaxe size={24} className="text-white drop-shadow-md" />
                      </div>
                    )}
                  </div>
                );
              })
            ))}
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-black/60 backdrop-blur-lg">
            {gameState === 'start' && (
              <>
                <div className="w-20 h-20 bg-amber-700 rounded-3xl flex items-center justify-center shadow-2xl mb-6">
                  <Pickaxe size={48} className="text-white" />
                </div>
                <h1 className="text-4xl font-black tracking-tighter mb-2 italic">ZENITH DRILLER</h1>
                <p className="text-amber-500/80 mb-8 max-w-xs text-sm leading-relaxed">
                  Dig down to the Core (200m). Use Arrow keys to move and mine blocks. Watch out for lava!
                </p>
                <div className="text-xs uppercase tracking-widest text-white/40 mb-8">
                  Personal Best: <span className="text-white font-mono">{maxDepth}m</span>
                </div>
                <button 
                  onClick={initGame}
                  className="px-10 py-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-2xl shadow-xl transition-all transform hover:scale-105 active:scale-95"
                >
                  START MISSION
                </button>
              </>
            )}

            {gameState === 'gameover' && (
              <div className="animate-in zoom-in duration-300">
                <Flame size={64} className="text-red-500 mx-auto mb-4" />
                <h2 className="text-5xl font-black text-red-500 mb-2">CRITICAL FAILURE</h2>
                <p className="text-white/60 mb-8 font-mono">Structure integrity lost at {depth}m</p>
                <button 
                  onClick={initGame}
                  className="px-10 py-4 bg-white text-black font-bold rounded-2xl shadow-xl transition-all hover:scale-105"
                >
                  REBOOT SYSTEMS
                </button>
              </div>
            )}

            {gameState === 'victory' && (
              <div className="animate-in zoom-in duration-500">
                <Zap size={64} className="text-cyan-400 mx-auto mb-4 animate-bounce" />
                <h2 className="text-5xl font-black text-cyan-400 mb-2">MISSION COMPLETE</h2>
                <p className="text-white/60 mb-8">You reached the Core with ${score} in treasures!</p>
                <button 
                  onClick={initGame}
                  className="px-10 py-4 bg-cyan-600 text-white font-bold rounded-2xl shadow-xl transition-all hover:scale-105"
                >
                  NEW EXPEDITION
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Instructions */}
      <div className="p-3 bg-black/20 text-[10px] text-center text-white/30 uppercase tracking-[0.2em] shrink-0">
        Controls: WASD or Arrows to Dig & Move
      </div>
    </div>
  );
};

export default DigMiner;
