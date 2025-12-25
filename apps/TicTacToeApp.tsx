
import React, { useState, useCallback, useEffect } from 'react';
import { RefreshCcw, Trophy, User, Bot, Users } from 'lucide-react';
import { kernel } from '../services/kernel';
import { useTranslation } from '../services/i18n';

type Player = 'X' | 'O';
type BoardState = (Player | null)[];

const TicTacToeApp: React.FC = () => {
  const settings = kernel.getSystemSettings();
  const t = useTranslation(settings.language);

  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [scores, setScores] = useState({ X: 0, O: 0 });
  const [isBotMode, setIsBotMode] = useState<boolean>(true);
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);
  
  const calculateWinner = (squares: BoardState) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6]             // diags
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: lines[i] };
      }
    }
    return null;
  };

  const result = calculateWinner(board);
  const winner = result?.winner;
  const isDraw = !winner && board.every(square => square !== null);

  const makeMove = useCallback((i: number) => {
    if (winner || board[i]) return;
    
    setBoard(prev => {
      const newBoard = [...prev];
      newBoard[i] = isXNext ? 'X' : 'O';
      
      const nextWinner = calculateWinner(newBoard);
      if (nextWinner) {
        setScores(s => ({ ...s, [nextWinner.winner]: s[nextWinner.winner as Player] + 1 }));
      }
      
      return newBoard;
    });
    setIsXNext(!isXNext);
  }, [isXNext, winner, board]);

  // Bot Logic
  useEffect(() => {
    if (isBotMode && !isXNext && !winner && !isDraw) {
      setIsBotThinking(true);
      const timer = setTimeout(() => {
        const bestMove = findBestMove(board);
        if (bestMove !== -1) {
          makeMove(bestMove);
        }
        setIsBotThinking(false);
      }, 600 + Math.random() * 400); // Simulate thinking
      return () => clearTimeout(timer);
    }
  }, [isBotMode, isXNext, board, winner, isDraw, makeMove]);

  const findBestMove = (currentBoard: BoardState): number => {
    const emptyIndices = currentBoard.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    
    // 1. Can Bot win now?
    for (const move of emptyIndices) {
      const tempBoard = [...currentBoard];
      tempBoard[move] = 'O';
      if (calculateWinner(tempBoard)) return move;
    }

    // 2. Must Bot block Player X?
    for (const move of emptyIndices) {
      const tempBoard = [...currentBoard];
      tempBoard[move] = 'X';
      if (calculateWinner(tempBoard)) return move;
    }

    // 3. Take center if available
    if (currentBoard[4] === null) return 4;

    // 4. Random move
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setIsBotThinking(false);
  };

  const toggleMode = () => {
    setIsBotMode(!isBotMode);
    resetGame();
    setScores({ X: 0, O: 0 });
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c] text-white p-6 items-center select-none font-sans overflow-y-auto">
      {/* Mode Switcher */}
      <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 mb-8 w-full max-w-[320px]">
        <button 
          onClick={toggleMode}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isBotMode ? 'bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
        >
          <Users size={14} /> {t('playerVsPlayer')}
        </button>
        <button 
          onClick={toggleMode}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isBotMode ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' : 'text-white/40 hover:text-white/60'}`}
        >
          <Bot size={14} /> {t('playerVsBot')}
        </button>
      </div>

      {/* Scoreboard */}
      <div className="w-full flex justify-between gap-4 mb-8">
        <div className={`flex-1 p-4 rounded-3xl border transition-all duration-500 ${isXNext && !winner && !isDraw ? 'bg-purple-600/20 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : 'bg-white/5 border-white/10'}`}>
          <div className="flex items-center gap-2 mb-1">
            <User size={14} className="text-purple-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Player X</span>
          </div>
          <div className="text-2xl font-black">{scores.X}</div>
        </div>
        <div className={`flex-1 p-4 rounded-3xl border transition-all duration-500 ${!isXNext && !winner && !isDraw ? 'bg-rose-600/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.2)]' : 'bg-white/5 border-white/10'}`}>
          <div className="flex items-center gap-2 mb-1">
            {isBotMode ? <Bot size={14} className="text-rose-400" /> : <User size={14} className="text-rose-400" />}
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-400">
              {isBotMode ? 'Zenith Bot' : 'Player O'}
            </span>
          </div>
          <div className="text-2xl font-black">{scores.O}</div>
        </div>
      </div>

      {/* Status */}
      <div className="mb-6 h-8 text-center">
        {winner ? (
          <div className="flex items-center gap-2 text-emerald-400 font-black animate-bounce uppercase italic tracking-tighter text-xl">
            <Trophy size={20} /> {winner === 'X' ? 'Player X' : (isBotMode ? 'Bot' : 'Player O')} Wins!
          </div>
        ) : isDraw ? (
          <div className="text-amber-400 font-black uppercase italic tracking-tighter text-xl">It's a Draw!</div>
        ) : isBotThinking ? (
          <div className="flex items-center gap-2 text-rose-500 font-bold uppercase tracking-widest text-xs animate-pulse">
            <Bot size={14} /> {t('botTurn')}
          </div>
        ) : (
          <div className="text-white/40 font-bold uppercase tracking-widest text-xs">
            Turn: <span className={isXNext ? 'text-purple-500' : 'text-rose-500'}>{isXNext ? 'X' : (isBotMode ? 'Bot (O)' : 'O')}</span>
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-[320px] aspect-square relative">
        {board.map((square, i) => {
          const isWinningSquare = result?.line.includes(i);
          return (
            <button
              key={i}
              disabled={isBotThinking || !!winner || !!square}
              onClick={() => makeMove(i)}
              className={`relative rounded-2xl flex items-center justify-center text-4xl font-black transition-all duration-300 transform active:scale-90 border
                ${square || winner || isBotThinking ? 'cursor-default' : 'hover:bg-white/5 hover:scale-105 active:scale-95'}
                ${isWinningSquare ? 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)] z-10' : 'bg-white/5 border-white/10'}
                ${isBotThinking && !square ? 'opacity-50' : ''}
              `}
            >
              {square === 'X' && (
                <span className="text-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)] animate-in zoom-in duration-300">X</span>
              )}
              {square === 'O' && (
                <span className="text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.8)] animate-in zoom-in duration-300">O</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <button 
        onClick={resetGame}
        className="mt-12 group flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/10 px-8 py-3 rounded-full font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-xl"
      >
        <RefreshCcw size={16} className="group-hover:rotate-180 transition-transform duration-500" />
        New Match
      </button>

      <div className="mt-8 text-[10px] font-black uppercase tracking-[0.3em] text-white/20 italic">
        Aura Intelligence Engine
      </div>
    </div>
  );
};

export default TicTacToeApp;
