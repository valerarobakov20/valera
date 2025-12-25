
import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Globe, Search, Shield, Lock, ExternalLink, AlertCircle } from 'lucide-react';

const BrowserApp: React.FC = () => {
  const [url, setUrl] = useState('https://www.google.com/search?igu=1');
  const [inputUrl, setInputUrl] = useState('google.com');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const navigate = (e: React.FormEvent) => {
    e.preventDefault();
    let target = inputUrl.trim();
    if (!target) return;

    setHasError(false);
    setIsLoading(true);

    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      if (target.includes('.') && !target.includes(' ')) {
        target = 'https://' + target;
      } else {
        target = `https://www.google.com/search?q=${encodeURIComponent(target)}&igu=1`;
      }
    }
    
    setUrl(target);
    setInputUrl(target.replace(/^https?:\/\/(www\.)?/, ''));
    
    // Fallback for visual loading state
    setTimeout(() => setIsLoading(false), 800);
  };

  const refresh = () => {
    setHasError(false);
    setIsLoading(true);
    const current = url;
    setUrl('');
    setTimeout(() => {
      setUrl(current);
      setIsLoading(false);
    }, 100);
  };

  const openExternal = () => {
    window.open(url, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-[#0c0c0c] text-slate-900 dark:text-white font-sans">
      {/* Browser Header */}
      <div className="h-14 border-b dark:border-white/10 flex items-center px-4 gap-4 bg-white/50 dark:bg-white/5 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-1 shrink-0">
          <button className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full disabled:opacity-30"><ChevronLeft size={18} /></button>
          <button className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full disabled:opacity-30"><ChevronRight size={18} /></button>
          <button onClick={refresh} className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full">
            <RotateCcw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        <form onSubmit={navigate} className="flex-1 flex items-center bg-slate-100 dark:bg-white/5 border dark:border-white/10 rounded-full px-4 py-1.5 gap-3 group focus-within:ring-2 ring-blue-500/20 transition-all">
          <div className="flex items-center gap-2 shrink-0">
             {url.startsWith('https') ? <Lock size={12} className="text-emerald-500" /> : <Shield size={12} className="text-amber-500" />}
             <Globe size={14} className="text-slate-400" />
          </div>
          <input 
            type="text" 
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            className="w-full bg-transparent border-none text-sm outline-none font-medium truncate"
            placeholder="Search or enter URL"
          />
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={openExternal}
            title="Open in new tab"
            className="p-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg shadow-blue-500/20 transition-all active:scale-90"
          >
            <ExternalLink size={16} />
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div className="flex-1 bg-white relative overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white dark:bg-[#0c0c0c]">
            <div className="flex flex-col items-center gap-4">
               <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Loading</span>
            </div>
          </div>
        )}

        {/* Browser Sandbox UI for sites that block iframes */}
        <div className="absolute inset-0 z-0 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#111] p-10 text-center">
          <div className="w-20 h-20 bg-slate-200 dark:bg-white/5 rounded-full flex items-center justify-center mb-6 text-slate-400">
            <AlertCircle size={40} />
          </div>
          <h3 className="text-lg font-black tracking-tight mb-2">Content Restricted</h3>
          <p className="text-sm text-slate-500 max-w-xs mb-8">
            This website might have blocked itself from being shown inside an iframe for security reasons.
          </p>
          <button 
            onClick={openExternal}
            className="px-6 py-2.5 bg-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-blue-600 transition-all shadow-xl active:scale-95"
          >
            Open in External Browser
          </button>
        </div>
        
        <iframe 
          ref={iframeRef}
          src={url}
          className="w-full h-full border-none relative z-10"
          title="browser-view"
          onLoad={() => setIsLoading(false)}
          sandbox="allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
        />
        
        {/* Anti-CORS Info Bar */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 px-6 py-3 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-bottom-4 duration-500">
           <Shield size={14} className="text-emerald-500" />
           <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest">
             Zenith Sandboxed View
           </p>
           <div className="h-4 w-[1px] bg-white/10" />
           <button 
             onClick={openExternal}
             className="text-[10px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-widest flex items-center gap-2"
           >
             Open Full Site <ExternalLink size={10} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default BrowserApp;
