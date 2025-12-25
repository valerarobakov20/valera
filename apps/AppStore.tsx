
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Download, CheckCircle2, Star, ShieldCheck, Gamepad2, Laptop, Package } from 'lucide-react';
import { kernel } from '../services/kernel';
import { AppId, SystemSettings } from '../types';
import { APPS } from '../constants';

interface AppStoreProps {
  onSettingsChange?: () => void;
}

const AppStore: React.FC<AppStoreProps> = ({ onSettingsChange }) => {
  const [settings, setSettings] = useState<SystemSettings>(kernel.getSystemSettings());
  const [installing, setInstalling] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<'all' | 'apps' | 'games'>('all');

  const availableApps = Object.entries(APPS)
    .filter(([id, app]) => !app.isSystem)
    .map(([id, app]) => ({ id: id as AppId, ...app }));

  const installApp = (id: AppId) => {
    if (installing[id]) return;
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        const currentLatestSettings = kernel.getSystemSettings();
        const newSettings = { 
          ...currentLatestSettings, 
          installedApps: [...new Set([...currentLatestSettings.installedApps, id])] 
        };
        kernel.saveSettings(newSettings);
        setSettings(newSettings);
        
        // Notify the main system that apps have changed
        if (onSettingsChange) onSettingsChange();

        setInstalling(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      } else {
        setInstalling(prev => ({ ...prev, [id]: progress }));
      }
    }, 400);
  };

  const uninstallApp = (id: AppId) => {
    const currentLatestSettings = kernel.getSystemSettings();
    const newSettings = {
      ...currentLatestSettings,
      installedApps: currentLatestSettings.installedApps.filter(appId => appId !== id)
    };
    kernel.saveSettings(newSettings);
    setSettings(newSettings);
    
    // Notify the main system
    if (onSettingsChange) onSettingsChange();
  };

  const filteredApps = availableApps.filter(app => {
    if (filter === 'all') return true;
    const isGame = ['snake', 'digminer'].includes(app.id);
    return filter === 'games' ? isGame : !isGame;
  });

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-[#0f1115] text-slate-900 dark:text-white">
      {/* Sidebar + Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Navigation */}
        <div className="w-56 border-r dark:border-white/5 p-6 space-y-2">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <ShoppingBag className="text-rose-500" /> Hub
          </h2>
          <button 
            onClick={() => setFilter('all')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${filter === 'all' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
          >
            <Package size={18} /> All Items
          </button>
          <button 
            onClick={() => setFilter('apps')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${filter === 'apps' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
          >
            <Laptop size={18} /> Software
          </button>
          <button 
            onClick={() => setFilter('games')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${filter === 'games' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
          >
            <Gamepad2 size={18} /> Games
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="mb-10">
            <h1 className="text-3xl font-black tracking-tight mb-2">Editor's Choice</h1>
            <p className="text-slate-500 dark:text-slate-400">Hand-picked applications for your Zenith experience.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApps.map(app => {
              const isInstalled = settings.installedApps.includes(app.id);
              const progress = installing[app.id];

              return (
                <div key={app.id} className="bg-white dark:bg-white/5 border dark:border-white/10 rounded-3xl p-6 flex flex-col gap-4 group hover:border-rose-500/50 transition-all hover:shadow-2xl">
                  <div className="flex items-start justify-between">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${app.color} text-white shadow-xl`}>
                      {React.cloneElement(app.icon as React.ReactElement<any>, { size: 28 })}
                    </div>
                    <div className="flex items-center gap-1 text-amber-500 bg-amber-500/10 px-2 py-1 rounded-full text-[10px] font-bold">
                      <Star size={10} fill="currentColor" /> 4.9
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-lg">{app.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      Professional {app.id === 'snake' ? 'gaming' : 'system'} tool built for Zenith OS Cosmos. Optimized for high performance.
                    </p>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t dark:border-white/5">
                    <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
                      <ShieldCheck size={12} /> Verified
                    </div>
                    
                    {progress !== undefined ? (
                      <div className="flex-1 h-8 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden relative">
                        <div 
                          className="absolute top-0 left-0 h-full bg-rose-500 transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-900 dark:text-white">
                          {Math.floor(progress)}%
                        </span>
                      </div>
                    ) : isInstalled ? (
                      <button 
                        onClick={() => uninstallApp(app.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-white/10 hover:bg-red-500 hover:text-white rounded-full text-xs font-bold transition-all"
                      >
                        <CheckCircle2 size={14} className="text-emerald-500" /> Installed
                      </button>
                    ) : (
                      <button 
                        onClick={() => installApp(app.id)}
                        className="flex items-center gap-2 px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-full text-xs font-bold shadow-lg shadow-rose-500/20 transition-all"
                      >
                        <Download size={14} /> Get
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppStore;
