
import React, { useState, useEffect } from 'react';
import { Monitor, User as UserIcon, Info, Palette, Image as ImageIcon, CheckCircle2, Code, ShieldCheck, Languages, Cpu, HardDrive, Wifi, WifiOff, Loader2, SignalHigh, SignalMedium, SignalLow, Lock } from 'lucide-react';
import { kernel } from '../services/kernel';
import { SystemSettings } from '../types';
import { useTranslation } from '../services/i18n';

const WALLPAPERS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=2000',
  'https://images.unsplash.com/photo-1635776062127-d379bfcbb9c8?auto=format&fit=crop&q=80&w=2000',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=2000',
  'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=2000',
  'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=2000',
  'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&q=80&w=2000'
];

const AVATARS = [
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Max',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=Luna',
  'https://api.dicebear.com/7.x/big-smile/svg?seed=Oliver',
  'https://api.dicebear.com/7.x/big-smile/svg?seed=Sophie',
  'https://api.dicebear.com/7.x/notionists/svg?seed=Zen'
];

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'es', name: 'Español', flag: '🇪🇸' }
] as const;

const NETWORKS = [
  { id: '1', name: 'Zenith_Air_5G', signal: 'high', secured: true },
  { id: '2', name: 'Aura_Guest', signal: 'medium', secured: false },
  { id: '3', name: 'Public_Web_Node', signal: 'low', secured: false },
  { id: '4', name: 'My_iPhone_Hotspot', signal: 'high', secured: true }
];

interface SettingsAppProps {
  onSettingsChange: () => void;
}

const SettingsApp: React.FC<SettingsAppProps> = ({ onSettingsChange }) => {
  const [activeTab, setActiveTab] = useState<'system' | 'personalization' | 'about' | 'network'>('personalization');
  const [currentSettings, setCurrentSettings] = useState<SystemSettings>(kernel.getSystemSettings());
  const [stats, setStats] = useState({ cpu: 8, ram: 3.2 });
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const t = useTranslation(currentSettings.language);

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({
        cpu: Math.floor(Math.random() * 10) + 4,
        ram: Number((3.1 + Math.random() * 0.3).toFixed(1))
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const updateSetting = (key: keyof SystemSettings, value: any) => {
    const newSettings = { ...currentSettings, [key]: value };
    setCurrentSettings(newSettings);
    kernel.saveSettings(newSettings);
    onSettingsChange();
  };

  const connectToNetwork = (networkName: string, id: string) => {
    setConnectingId(id);
    setTimeout(() => {
      updateSetting('connectedNetwork', networkName);
      setConnectingId(null);
    }, 2000);
  };

  return (
    <div className="flex h-full bg-[#fdfdfd] dark:bg-[#080808] text-slate-900 dark:text-white">
      {/* Sidebar */}
      <div className="w-64 border-r dark:border-white/5 p-6 space-y-2 bg-slate-50/50 dark:bg-black/20 backdrop-blur-md">
        <h2 className="text-xl font-black mb-8 tracking-tighter uppercase italic text-purple-600">Aura 1.8.2</h2>
        <button 
          onClick={() => setActiveTab('personalization')}
          className={`w-full flex items-center gap-3 px-5 py-3 rounded-2xl transition-all ${activeTab === 'personalization' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-500/30 scale-[1.02]' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
        >
          <Palette size={18} />
          <span className="text-sm font-bold tracking-tight">{t('appearance')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('network')}
          className={`w-full flex items-center gap-3 px-5 py-3 rounded-2xl transition-all ${activeTab === 'network' ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-xl shadow-blue-500/30 scale-[1.02]' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
        >
          <Wifi size={18} />
          <span className="text-sm font-bold tracking-tight">{t('network')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('system')}
          className={`w-full flex items-center gap-3 px-5 py-3 rounded-2xl transition-all ${activeTab === 'system' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-500/30 scale-[1.02]' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
        >
          <Monitor size={18} />
          <span className="text-sm font-bold tracking-tight">{t('system')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('about')}
          className={`w-full flex items-center gap-3 px-5 py-3 rounded-2xl transition-all ${activeTab === 'about' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-500/30 scale-[1.02]' : 'hover:bg-slate-200 dark:hover:bg-white/5'}`}
        >
          <Info size={18} />
          <span className="text-sm font-bold tracking-tight">{t('about')}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
        {activeTab === 'personalization' && (
          <div className="max-w-3xl space-y-12 animate-in fade-in slide-in-from-right-8 duration-700">
            <div>
              <h2 className="text-4xl font-black tracking-tighter mb-2">{t('appearance')}</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium tracking-tight">The Aura environment is highly customizable.</p>
            </div>
            
            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1.5 h-6 bg-purple-600 rounded-full" />
                <h3 className="font-black tracking-tight text-lg">{t('identity')}</h3>
              </div>
              <div className="flex items-center gap-10 p-8 bg-white dark:bg-white/5 rounded-[32px] border dark:border-white/10 shadow-2xl backdrop-blur-3xl">
                <div className="relative group">
                   <img src={currentSettings.userAvatar} className="relative w-32 h-32 rounded-full border-4 border-white dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 p-3 object-contain shadow-2xl transition-transform group-hover:rotate-12" alt="Avatar" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-5">
                    {AVATARS.map((url, i) => (
                      <button 
                        key={i} 
                        onClick={() => updateSetting('userAvatar', url)}
                        className={`relative w-14 h-14 rounded-full overflow-hidden border-2 transition-all p-1 bg-slate-100 dark:bg-white/5 ${currentSettings.userAvatar === url ? 'border-purple-500 scale-125 shadow-2xl ring-4 ring-purple-500/20' : 'border-transparent hover:scale-110'}`}
                      >
                        <img src={url} className="w-full h-full object-contain" alt="Avatar option" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                <h3 className="font-black tracking-tight text-lg">{t('wallpapers')}</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                {WALLPAPERS.map((url, i) => (
                  <button 
                    key={i} 
                    onClick={() => updateSetting('wallpaper', url)}
                    className={`relative aspect-[16/10] rounded-[28px] overflow-hidden border-4 transition-all ${currentSettings.wallpaper === url ? 'border-purple-500 scale-105 shadow-2xl ring-8 ring-purple-500/10' : 'border-white dark:border-zinc-900 hover:border-purple-500/40 hover:scale-[1.02]'}`}
                  >
                    <img src={url} className="w-full h-full object-cover" alt="Wallpaper option" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'network' && (
          <div className="max-w-3xl space-y-12 animate-in fade-in slide-in-from-right-8 duration-700">
            <div>
              <h2 className="text-4xl font-black tracking-tighter mb-2">{t('network')}</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium tracking-tight">Connect to the digital pulse of the universe.</p>
            </div>

            <section className="p-8 bg-white dark:bg-white/5 rounded-[32px] border dark:border-white/10 shadow-xl backdrop-blur-xl">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                     <div className={`p-3 rounded-2xl ${currentSettings.wifiEnabled ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-400'}`}>
                        {currentSettings.wifiEnabled ? <Wifi size={24} /> : <WifiOff size={24} />}
                     </div>
                     <div>
                        <h3 className="text-xl font-black tracking-tight">{t('wifi')}</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                           {currentSettings.wifiEnabled ? t('connected') : t('disconnected')}
                        </p>
                     </div>
                  </div>
                  <button 
                     onClick={() => updateSetting('wifiEnabled', !currentSettings.wifiEnabled)}
                     className={`w-14 h-8 rounded-full transition-all relative ${currentSettings.wifiEnabled ? 'bg-blue-500' : 'bg-slate-300 dark:bg-white/10'}`}
                  >
                     <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-all ${currentSettings.wifiEnabled ? 'right-1' : 'left-1'}`} />
                  </button>
               </div>

               {currentSettings.wifiEnabled && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
                     <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 mb-4">{t('availableNetworks')}</h4>
                     <div className="space-y-2">
                        {NETWORKS.map(net => {
                           const isConnected = currentSettings.connectedNetwork === net.name;
                           const isConnecting = connectingId === net.id;

                           return (
                              <button 
                                 key={net.id}
                                 onClick={() => !isConnected && connectToNetwork(net.name, net.id)}
                                 disabled={isConnecting}
                                 className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${isConnected ? 'bg-blue-500/10 border-blue-500' : 'bg-slate-50 dark:bg-white/5 border-transparent hover:border-slate-300 dark:hover:border-white/20'}`}
                              >
                                 <div className="flex items-center gap-4">
                                    {net.signal === 'high' ? <SignalHigh size={18} className="text-blue-500" /> : net.signal === 'medium' ? <SignalMedium size={18} className="text-slate-400" /> : <SignalLow size={18} className="text-slate-500" />}
                                    <span className={`font-bold tracking-tight ${isConnected ? 'text-blue-500' : ''}`}>{net.name}</span>
                                    {net.secured && <Lock size={12} className="text-slate-400" />}
                                 </div>
                                 <div className="flex items-center gap-3">
                                    {isConnecting ? (
                                       <Loader2 size={16} className="animate-spin text-blue-500" />
                                    ) : isConnected ? (
                                       <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest">{t('connected')}</span>
                                    ) : null}
                                 </div>
                              </button>
                           );
                        })}
                     </div>
                  </div>
               )}
            </section>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="max-w-3xl space-y-12 animate-in fade-in slide-in-from-right-8 duration-700">
            <h2 className="text-4xl font-black tracking-tighter mb-2">{t('system')}</h2>
            
            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                <h3 className="font-black tracking-tight text-lg">System Metrics</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 bg-white dark:bg-white/5 rounded-[32px] border dark:border-white/10 shadow-xl backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-bold tracking-tight">CPU Usage</span>
                    <span className="font-mono text-emerald-500 font-bold">{stats.cpu}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${stats.cpu}%` }} />
                  </div>
                </div>
                <div className="p-8 bg-white dark:bg-white/5 rounded-[32px] border dark:border-white/10 shadow-xl backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-bold tracking-tight">Memory</span>
                    <span className="font-mono text-blue-500 font-bold">{stats.ram} GB</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${(stats.ram / 16) * 100}%` }} />
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1.5 h-6 bg-amber-500 rounded-full" />
                <h3 className="font-black tracking-tight text-lg">{t('language')}</h3>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => updateSetting('language', lang.code)}
                    className={`flex items-center justify-between p-5 rounded-[24px] border transition-all ${currentSettings.language === lang.code ? 'bg-purple-600/10 border-purple-500 shadow-xl' : 'bg-white dark:bg-white/5 border-transparent hover:bg-slate-100 dark:hover:bg-white/10'}`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{lang.flag}</span>
                      <span className="font-bold tracking-tight text-lg">{lang.name}</span>
                    </div>
                    {currentSettings.language === lang.code && <CheckCircle2 className="text-purple-500" size={24} />}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-right-8 duration-700 pb-12">
            <div className="flex flex-col items-center text-center p-16 bg-white dark:bg-white/5 rounded-[48px] border dark:border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.3)] backdrop-blur-3xl relative overflow-hidden">
              <div className="w-32 h-32 bg-gradient-to-tr from-rose-600 via-purple-600 to-indigo-500 rounded-[40px] flex items-center justify-center shadow-2xl mb-10 relative rotate-12 transition-transform">
                <div className="w-16 h-16 bg-white rounded-xl rotate-45" />
                <div className="absolute -bottom-3 -right-3 bg-white text-black text-[12px] font-black px-3 py-1.5 rounded-2xl shadow-xl uppercase tracking-tighter">AURA</div>
              </div>

              <h3 className="text-5xl font-black tracking-tighter mb-2 italic">ZENITH OS</h3>
              <p className="text-purple-600 font-black text-xl mb-10 tracking-[0.4em] uppercase">Aura Edition 1.8.2</p>
              
              <div className="grid grid-cols-2 gap-12 w-full text-left border-t dark:border-white/10 pt-12">
                <div>
                  <p className="text-[11px] text-slate-400 uppercase tracking-widest font-black mb-3">Architecture</p>
                  <p className="text-lg font-black tracking-tight">Asymmetric Vertical</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 uppercase tracking-widest font-black mb-3">UI Modality</p>
                  <p className="text-lg font-black tracking-tight">Aura Frosted Glass</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsApp;
