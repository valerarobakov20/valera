
import React, { useState, useEffect, useCallback } from 'react';
import { SystemStatus, WindowState, AppId, Notification, SystemSettings } from './types';
import { kernel } from './services/kernel';
import BootScreen from './components/BootScreen';
import LoginScreen from './components/LoginScreen';
import Window from './components/Window';
import StartMenu from './components/StartMenu';
import FileExplorer from './apps/FileExplorer';
import GeminiAI from './apps/GeminiAI';
import SettingsApp from './apps/SettingsApp';
import SnakeGame from './apps/SnakeGame';
import CameraApp from './apps/CameraApp';
import GalleryApp from './apps/GalleryApp';
import DigMiner from './apps/DigMiner';
import CalculatorApp from './apps/CalculatorApp';
import AppStore from './apps/AppStore';
import TicTacToeApp from './apps/TicTacToeApp';
import BrowserApp from './apps/BrowserApp';
import { APPS } from './constants';
import { useTranslation } from './services/i18n';
import { Search, Wifi, WifiOff, Volume2, Battery, Bell, Calendar, ChevronUp, Layers } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<SystemStatus>(SystemStatus.BOOTING);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [showStart, setShowStart] = useState(false);
  const [settings, setSettings] = useState<SystemSettings>(kernel.getSystemSettings());
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const t = useTranslation(settings.language);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBootComplete = useCallback(() => {
    setStatus(SystemStatus.LOGIN);
  }, []);

  const handleLogin = useCallback(() => {
    refreshSettings();
    setStatus(SystemStatus.RUNNING);
  }, []);

  const handleLogout = useCallback(() => {
    setStatus(SystemStatus.LOGIN);
    setWindows([]);
    setShowStart(false);
  }, []);

  const refreshSettings = useCallback(() => {
    const newSettings = kernel.getSystemSettings();
    setSettings(newSettings);
  }, []);

  const launchApp = (appId: AppId) => {
    const currentInstalled = kernel.getSystemSettings().installedApps;
    
    if (!currentInstalled.includes(appId)) {
      launchApp('store');
      return;
    }

    const existing = windows.find(w => w.appId === appId);
    if (existing) {
      if (existing.isMinimized) {
        setWindows(prev => prev.map(w => w.id === existing.id ? { ...w, isMinimized: false } : w));
      }
      setActiveWindowId(existing.id);
      setShowStart(false);
      return;
    }

    const app = APPS[appId];
    const newId = Math.random().toString(36).substr(2, 9);
    
    // Improved initial position calculation to avoid going off-screen
    const offsetIndex = windows.length % 8;
    const initialX = 160 + (offsetIndex * 30);
    const initialY = 80 + (offsetIndex * 25);

    const newWindow: WindowState = {
      id: newId,
      appId,
      title: app.name,
      isMinimized: false,
      isMaximized: false,
      zIndex: windows.length + 100,
      position: { 
        x: initialX, 
        y: initialY 
      },
      size: app.defaultSize
    };

    setWindows(prev => [...prev, newWindow]);
    setActiveWindowId(newId);
    setShowStart(false);
  };

  const closeWindow = (id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
    if (activeWindowId === id) setActiveWindowId(null);
  };

  const focusWindow = (id: string) => {
    setActiveWindowId(id);
    setWindows(prev => {
      const maxZ = Math.max(...prev.map(w => w.zIndex), 0);
      return prev.map(w => w.id === id ? { ...w, zIndex: maxZ + 1, isMinimized: false } : w);
    });
  };

  const toggleMinimize = (id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: !w.isMinimized } : w));
    if (activeWindowId === id) setActiveWindowId(null);
  };

  const toggleMaximize = (id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));
  };

  if (status === SystemStatus.BOOTING) {
    return <BootScreen onBootComplete={handleBootComplete} />;
  }

  if (status === SystemStatus.LOGIN) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const desktopApps = Object.entries(APPS)
    .filter(([id]) => settings.installedApps.includes(id as AppId));

  return (
    <div 
      className="fixed inset-0 bg-cover bg-center overflow-hidden transition-all duration-1000 ease-in-out"
      style={{ backgroundImage: `url('${settings.wallpaper}')` }}
      onClick={() => showStart && setShowStart(false)}
    >
      {/* Noise Overlay */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 mix-blend-overlay" />

      {/* Vertical Dock (Left) */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 w-20 py-8 bg-black/40 backdrop-blur-[80px] border border-white/20 dark:border-white/5 rounded-[40px] flex flex-col items-center gap-4 z-[6000] shadow-[0_30px_100_rgba(0,0,0,0.7)] group">
        <button 
          onClick={(e) => { e.stopPropagation(); setShowStart(!showStart); }}
          className={`p-4 rounded-[28px] transition-all duration-500 ${showStart ? 'bg-white/20 scale-110 shadow-[0_0_30px_rgba(168,85,247,0.4)]' : 'hover:bg-white/10 active:scale-90 hover:scale-110'}`}
        >
          <div className="w-9 h-9 bg-gradient-to-tr from-purple-600 via-indigo-500 to-blue-400 rounded-xl flex items-center justify-center shadow-lg">
            <div className="w-4 h-4 bg-white rounded-md rotate-45" />
          </div>
        </button>
        
        <div className="h-[1px] w-10 bg-white/20 my-2" />

        <div className="flex flex-col items-center gap-4 overflow-y-auto no-scrollbar max-h-[60vh]">
          {Object.entries(APPS).filter(([id]) => settings.installedApps.includes(id as AppId)).map(([id, app]) => {
            const isRunning = windows.some(w => w.appId === id);
            const isActive = windows.some(w => w.appId === id && w.id === activeWindowId);
            return (
              <button 
                key={id}
                onClick={() => launchApp(id as AppId)}
                className={`group relative p-3 rounded-[24px] transition-all duration-500 ${isActive ? 'bg-white/20 scale-110 shadow-2xl' : 'hover:bg-white/10'}`}
              >
                <div className={`transition-all duration-500 ${isActive ? 'scale-110' : 'group-hover:scale-125 group-hover:translate-x-2'}`}>
                   <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${app.color} text-white shadow-lg`}>
                      {React.cloneElement(app.icon as React.ReactElement<any>, { size: 24, strokeWidth: 2 })}
                   </div>
                </div>
                {isRunning && (
                  <div className={`absolute left-[-8px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-all duration-500 ${isActive ? 'bg-white h-6' : 'bg-white/30'}`} />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-auto flex flex-col items-center gap-6 pb-2">
           <div className="flex flex-col items-center gap-1">
             <span className="text-[12px] font-black text-white">{currentTime.toLocaleTimeString(settings.language, { hour: '2-digit', minute: '2-digit' })}</span>
             {settings.wifiEnabled ? (
                <div className="flex flex-col items-center gap-0.5">
                   <Wifi size={16} className="text-blue-400" />
                   <span className="text-[6px] font-black text-blue-400 uppercase tracking-tighter truncate max-w-[40px] text-center">{settings.connectedNetwork}</span>
                </div>
             ) : (
                <WifiOff size={16} className="text-white/40" />
             )}
           </div>
        </div>
      </div>

      {/* Desktop Column (Right) */}
      <div className="absolute top-0 right-0 h-full w-40 p-10 flex flex-col gap-8 content-start items-end pointer-events-none overflow-y-auto no-scrollbar">
        {desktopApps.map(([id, app]) => (
          <button 
            key={id}
            onDoubleClick={() => launchApp(id as AppId)}
            className="group flex flex-col items-center gap-3 w-28 p-3 rounded-[32px] hover:bg-white/10 hover:backdrop-blur-3xl border border-transparent hover:border-white/10 transition-all pointer-events-auto active:scale-95 text-right"
          >
            <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center ${app.color} text-white shadow-2xl group-hover:shadow-[0_15px_30px_rgba(0,0,0,0.5)] transition-all duration-500 group-hover:-rotate-6`}>
              {React.cloneElement(app.icon as React.ReactElement<any>, { size: 30, strokeWidth: 1.5 })}
            </div>
            <span className="text-[10px] font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] text-center tracking-widest uppercase italic truncate w-full">
              {app.name}
            </span>
          </button>
        ))}
      </div>

      {/* Windows Layer */}
      <div className="absolute inset-0 pl-32 pr-40 pointer-events-none">
        <div className="relative w-full h-full pointer-events-auto">
          {windows.map(windowData => (
            <Window 
              key={windowData.id}
              window={windowData}
              onClose={closeWindow}
              onMinimize={toggleMinimize}
              onMaximize={toggleMaximize}
              onFocus={focusWindow}
            >
              {windowData.appId === 'explorer' && <FileExplorer />}
              {windowData.appId === 'ai' && <GeminiAI />}
              {windowData.appId === 'snake' && <SnakeGame />}
              {windowData.appId === 'tictactoe' && <TicTacToeApp />}
              {windowData.appId === 'camera' && <CameraApp />}
              {windowData.appId === 'gallery' && <GalleryApp />}
              {windowData.appId === 'digminer' && <DigMiner />}
              {windowData.appId === 'calculator' && <CalculatorApp />}
              {windowData.appId === 'browser' && <BrowserApp />}
              {windowData.appId === 'store' && <AppStore onSettingsChange={refreshSettings} />}
              {windowData.appId === 'terminal' && (
                <div className="bg-zinc-950/95 h-full p-8 font-mono text-emerald-400 text-sm overflow-auto">
                  <div className="flex items-center gap-3 mb-6 opacity-40">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    AURA KERNEL v{kernel.VERSION}
                  </div>
                  <p className="text-white/60">System Ready. Environment: <span className="text-purple-400">ASYMMETRIC</span></p>
                  <p className="mt-4 text-emerald-500/80 font-bold">$ aura --v</p>
                  <p className="text-white/80">Design Modality: <span className="text-purple-400 font-bold">AURA 1.8.2</span></p>
                  <p className="mt-4 animate-pulse">$ <span className="w-3 h-5 bg-emerald-400 inline-block align-middle" /></p>
                </div>
              )}
              {windowData.appId === 'settings' && <SettingsApp onSettingsChange={refreshSettings} />}
            </Window>
          ))}
        </div>
      </div>

      {/* Start Menu Layer */}
      {showStart && <StartMenu onLaunch={launchApp} onLogout={handleLogout} />}
    </div>
  );
};

export default App;
