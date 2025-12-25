
import React, { useState } from 'react';
import { Search, Power, ChevronRight, Sparkles, Clock, ShoppingBag } from 'lucide-react';
import { APPS } from '../constants';
import { AppId, SystemSettings } from '../types';
import { kernel } from '../services/kernel';
import { useTranslation } from '../services/i18n';

interface StartMenuProps {
  onLaunch: (appId: AppId) => void;
  onLogout: () => void;
}

const StartMenu: React.FC<StartMenuProps> = ({ onLaunch, onLogout }) => {
  const [search, setSearch] = useState('');
  const settings: SystemSettings = kernel.getSystemSettings();
  const t = useTranslation(settings.language);

  const appList = Object.entries(APPS)
    .filter(([id]) => settings.installedApps.includes(id as AppId))
    .filter(([_, app]) => app.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="absolute left-32 bottom-8 w-[640px] max-h-[80%] bg-white/60 dark:bg-[#0c0c0c]/90 backdrop-blur-[100px] rounded-[48px] border border-white/30 dark:border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.8)] flex flex-col z-[5000] animate-in slide-in-from-left-20 zoom-in-95 duration-700 overflow-hidden">
      
      {/* Search Header */}
      <div className="p-10 pb-6">
        <div className="relative group">
          <div className="absolute inset-0 bg-purple-500/20 blur-2xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-500 transition-colors" size={24} />
          <input 
            type="text"
            placeholder={t('search')}
            className="w-full bg-slate-100/50 dark:bg-white/5 border border-transparent focus:border-purple-500/30 rounded-[24px] py-4 pl-16 pr-8 text-lg font-bold outline-none transition-all dark:text-white backdrop-blur-md"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-10 pb-10 custom-scrollbar">
        {/* Pinned Grid */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-purple-600 flex items-center gap-3">
              <Sparkles size={16} /> {t('pinned')}
            </h3>
            <button className="text-[10px] font-black uppercase text-slate-500 hover:text-purple-500 transition-colors tracking-widest">{t('allApps')}</button>
          </div>
          <div className="grid grid-cols-4 gap-y-10 gap-x-6">
            {appList.map(([id, app]) => (
              <button 
                key={id}
                onClick={() => onLaunch(id as AppId)}
                className="flex flex-col items-center gap-4 group transition-all"
              >
                <div className={`w-18 h-18 rounded-[28px] ${app.color} text-white shadow-2xl flex items-center justify-center group-hover:scale-110 group-hover:-translate-y-2 group-hover:shadow-purple-500/40 transition-all duration-500`}>
                  {React.cloneElement(app.icon as React.ReactElement<any>, { size: 34, strokeWidth: 1.5 })}
                </div>
                <span className="text-[10px] font-black dark:text-slate-300 text-center tracking-[0.1em] uppercase italic truncate w-full px-2">{app.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recommended Area */}
        <div>
          <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-rose-500 flex items-center gap-3 mb-6">
            <Clock size={16} /> {t('recommended')}
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-4 p-5 bg-white/40 dark:bg-white/5 rounded-[32px] border border-white/10 hover:bg-white dark:hover:bg-white/10 cursor-pointer transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="text-sm font-black dark:text-slate-100 tracking-tight">Version 1.8.2 Aura</p>
                <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">New Dock Layout</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto p-8 bg-slate-100/50 dark:bg-black/30 border-t dark:border-white/10 flex justify-between items-center px-10">
        <div className="flex items-center gap-4 hover:bg-white dark:hover:bg-white/10 p-2 rounded-[24px] cursor-pointer transition-all group">
          <img src={settings.userAvatar} alt="Avatar" className="w-12 h-12 rounded-full border-2 border-purple-500 p-1 bg-white dark:bg-zinc-900 shadow-xl" />
          <div className="flex flex-col">
            <span className="text-md font-black dark:text-slate-100 tracking-tighter italic">{settings.userName}</span>
            <span className="text-[9px] font-black text-purple-600 uppercase tracking-widest">Aura Admin</span>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-12 h-12 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-[20px] flex items-center justify-center transition-all shadow-lg active:scale-90"
        >
          <Power size={20} />
        </button>
      </div>
    </div>
  );
};

export default StartMenu;
