
import React, { useState, useEffect, useRef } from 'react';
import { X, Minus, Maximize2, Square } from 'lucide-react';
import { WindowState, AppId } from '../types';
import { APPS } from '../constants';

interface WindowProps {
  window: WindowState;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximize: (id: string) => void;
  onFocus: (id: string) => void;
  children: React.ReactNode;
}

const Window: React.FC<WindowProps> = ({ window: windowData, onClose, onMinimize, onMaximize, onFocus, children }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [pos, setPos] = useState(windowData.position);
  const startRef = useRef({ x: 0, y: 0, winX: 0, winY: 0 });
  const app = APPS[windowData.appId];

  if (windowData.isMinimized) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (windowData.isMaximized) return;
    setIsDragging(true);
    onFocus(windowData.id);
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      winX: pos.x,
      winY: pos.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - startRef.current.x;
      const dy = e.clientY - startRef.current.y;
      
      // FIX: Prevent window title bar from going above the screen (y < 0)
      const newY = Math.max(0, startRef.current.winY + dy);
      
      setPos({
        x: startRef.current.winX + dx,
        y: newY
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const style: React.CSSProperties = windowData.isMaximized 
    ? {
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: windowData.zIndex,
      }
    : {
        top: `${pos.y}px`,
        left: `${pos.x}px`,
        width: `${windowData.size.width}px`,
        height: `${windowData.size.height}px`,
        zIndex: windowData.zIndex,
      };

  return (
    <div 
      className={`absolute flex flex-col overflow-hidden bg-white/70 dark:bg-[#080808]/80 backdrop-blur-[80px] border border-white/20 dark:border-white/10 rounded-[32px] window-shadow transition-all duration-500 ease-out ${isDragging ? 'shadow-2xl scale-[1.01] rotate-1 z-[9999]' : ''}`}
      style={style}
      onClick={() => onFocus(windowData.id)}
    >
      {/* Title Bar - Controls on Left */}
      <div 
        className="h-14 flex items-center justify-between px-6 select-none active:cursor-grabbing bg-white/5 dark:bg-white/5 border-b border-white/10"
        onMouseDown={handleMouseDown}
        onDoubleClick={() => onMaximize(windowData.id)}
      >
        <div className="flex items-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onClose(windowData.id); }}
            className="w-3.5 h-3.5 bg-rose-500/80 hover:bg-rose-500 rounded-full flex items-center justify-center text-transparent hover:text-white transition-all group/btn"
          >
            <X size={8} strokeWidth={4} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onMinimize(windowData.id); }}
            className="w-3.5 h-3.5 bg-amber-500/80 hover:bg-amber-500 rounded-full flex items-center justify-center text-transparent hover:text-white transition-all group/btn"
          >
            <Minus size={8} strokeWidth={4} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onMaximize(windowData.id); }}
            className="w-3.5 h-3.5 bg-emerald-500/80 hover:bg-emerald-500 rounded-full flex items-center justify-center text-transparent hover:text-white transition-all group/btn"
          >
            <Maximize2 size={8} strokeWidth={4} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-black tracking-[0.2em] dark:text-gray-300 uppercase italic opacity-60">{windowData.title}</span>
          <div className={`w-8 h-8 rounded-xl ${app.color} text-white flex items-center justify-center shadow-lg`}>
            {React.cloneElement(app.icon as React.ReactElement<any>, { size: 16 })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto bg-transparent relative custom-scrollbar">
        {children}
      </div>
    </div>
  );
};

export default Window;
