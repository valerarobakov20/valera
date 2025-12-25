
import React from 'react';
import { 
  Folder, 
  Settings, 
  Terminal, 
  FileText, 
  Sparkles, 
  Globe, 
  Gamepad2,
  Camera,
  Image as ImageIcon,
  Pickaxe,
  Calculator,
  ShoppingBag,
  Grid3X3
} from 'lucide-react';
import { AppId } from './types';

export const APPS: Record<AppId, { 
  name: string, 
  icon: React.ReactNode, 
  color: string, 
  defaultSize: { width: number, height: number },
  isSystem?: boolean
}> = {
  explorer: { 
    name: 'Explorer', 
    icon: <Folder size={20} />, 
    color: 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-blue-500/40',
    defaultSize: { width: 800, height: 500 },
    isSystem: true
  },
  settings: { 
    name: 'Settings', 
    icon: <Settings size={20} />, 
    color: 'bg-gradient-to-br from-slate-400 to-slate-600 shadow-slate-500/40',
    defaultSize: { width: 700, height: 600 },
    isSystem: true
  },
  store: {
    name: 'Zenith Hub',
    icon: <ShoppingBag size={20} />,
    color: 'bg-gradient-to-br from-fuchsia-500 to-purple-700 shadow-purple-500/40',
    defaultSize: { width: 850, height: 600 },
    isSystem: true
  },
  ai: { 
    name: 'Zenith AI', 
    icon: <Sparkles size={20} />, 
    color: 'bg-gradient-to-br from-violet-500 to-indigo-700 shadow-indigo-500/40',
    defaultSize: { width: 450, height: 650 },
    isSystem: true
  },
  terminal: { 
    name: 'Terminal', 
    icon: <Terminal size={20} />, 
    color: 'bg-gradient-to-br from-zinc-700 to-zinc-900 shadow-zinc-800/40',
    defaultSize: { width: 600, height: 400 },
    isSystem: true
  },
  browser: { 
    name: 'Browser', 
    icon: <Globe size={20} />, 
    color: 'bg-gradient-to-br from-cyan-400 to-blue-500 shadow-cyan-500/40',
    defaultSize: { width: 850, height: 600 }, // Reduced from 900x700
    isSystem: true
  },
  calculator: {
    name: 'Calculator',
    icon: <Calculator size={20} />,
    color: 'bg-gradient-to-br from-orange-400 to-red-600 shadow-orange-500/40',
    defaultSize: { width: 320, height: 480 },
    isSystem: true
  },
  notepad: { 
    name: 'Notepad', 
    icon: <FileText size={20} />, 
    color: 'bg-gradient-to-br from-amber-400 to-yellow-600 shadow-amber-500/40',
    defaultSize: { width: 500, height: 400 }
  },
  snake: {
    name: 'Snake Game',
    icon: <Gamepad2 size={20} />,
    color: 'bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-500/40',
    defaultSize: { width: 500, height: 600 }
  },
  tictactoe: {
    name: 'Tic-Tac-Toe',
    icon: <Grid3X3 size={20} />,
    color: 'bg-gradient-to-br from-pink-500 to-rose-700 shadow-pink-500/40',
    defaultSize: { width: 400, height: 550 }
  },
  camera: {
    name: 'Camera',
    icon: <Camera size={20} />,
    color: 'bg-gradient-to-br from-rose-400 to-pink-600 shadow-rose-500/40',
    defaultSize: { width: 640, height: 520 }
  },
  gallery: {
    name: 'Gallery',
    icon: <ImageIcon size={20} />,
    color: 'bg-gradient-to-br from-indigo-400 to-purple-600 shadow-indigo-500/40',
    defaultSize: { width: 750, height: 550 }
  },
  digminer: {
    name: 'Zenith Driller',
    icon: <Pickaxe size={20} />,
    color: 'bg-gradient-to-br from-amber-700 to-orange-900 shadow-amber-800/40',
    defaultSize: { width: 400, height: 650 }
  }
};

export const INITIAL_FILES: any[] = [
  { id: '1', name: 'Documents', type: 'folder', parentId: null },
  { id: '2', name: 'Pictures', type: 'folder', parentId: null },
  { id: '3', name: 'System', type: 'folder', parentId: null },
  { id: '4', name: 'Welcome.txt', type: 'file', content: 'Welcome to Zenith OS 1.8.2 Aura! Pure elegance in asymmetric computing.', parentId: '1' },
];
