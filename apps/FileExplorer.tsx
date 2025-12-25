
import React, { useState } from 'react';
import { ChevronRight, Folder, File, ArrowLeft, ArrowRight, ArrowUp, Search, Grid, List } from 'lucide-react';
import { FileEntry } from '../types';
import { kernel } from '../services/kernel';

const FileExplorer: React.FC = () => {
  const [fs, setFs] = useState<FileEntry[]>(kernel.getFileSystem());
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [history, setHistory] = useState<(string | null)[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const navigateTo = (folderId: string | null) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(folderId);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentFolder(folderId);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setCurrentFolder(history[historyIndex - 1]);
    }
  };

  const items = fs.filter(item => item.parentId === currentFolder);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#121212] dark:text-white">
      {/* Navigation Bar */}
      <div className="h-12 border-b dark:border-white/10 flex items-center px-4 gap-4 bg-gray-50/50 dark:bg-white/5">
        <div className="flex items-center gap-1">
          <button onClick={goBack} disabled={historyIndex <= 0} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded disabled:opacity-30">
            <ArrowLeft size={16} />
          </button>
          <button className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded opacity-30">
            <ArrowRight size={16} />
          </button>
          <button onClick={() => navigateTo(null)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded">
            <ArrowUp size={16} />
          </button>
        </div>
        
        <div className="flex-1 flex items-center bg-white dark:bg-white/5 border dark:border-white/10 rounded px-2 py-1 gap-2 text-sm overflow-hidden">
          <Folder size={14} className="text-blue-500 shrink-0" />
          <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap scrollbar-hide">
            <span>This PC</span>
            {currentFolder && (
              <>
                <ChevronRight size={14} className="text-gray-400" />
                <span>{fs.find(f => f.id === currentFolder)?.name}</span>
              </>
            )}
          </div>
        </div>

        <div className="w-64 relative">
          <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search folder" 
            className="w-full bg-white dark:bg-white/5 border dark:border-white/10 rounded py-1 pl-8 pr-2 text-xs outline-none"
          />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-48 border-r dark:border-white/10 p-4 space-y-4 hidden md:block">
          <div>
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Favorites</h4>
            <div className="space-y-1">
              {['Home', 'Documents', 'Downloads', 'Pictures'].map(item => (
                <div key={item} className="flex items-center gap-2 p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-sm cursor-pointer">
                  <div className="w-4 flex justify-center">
                    <Folder size={14} className="text-blue-400" />
                  </div>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* File Grid */}
        <div className="flex-1 p-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 items-start content-start overflow-y-auto">
          {items.map(item => (
            <div 
              key={item.id}
              onDoubleClick={() => item.type === 'folder' ? navigateTo(item.id) : null}
              className="flex flex-col items-center gap-1 group p-4 rounded hover:bg-blue-500/10 hover:outline outline-1 outline-blue-500/30 transition-all cursor-pointer text-center"
            >
              <div className="relative">
                {item.type === 'folder' ? (
                  <Folder size={48} className="text-blue-500 fill-blue-500/20 group-hover:scale-110 transition-transform" />
                ) : (
                  <File size={48} className="text-gray-400 fill-gray-400/10 group-hover:scale-110 transition-transform" />
                )}
              </div>
              <span className="text-xs truncate w-full px-1">{item.name}</span>
            </div>
          ))}
          {items.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center opacity-30 py-20">
              <Folder size={64} strokeWidth={1} />
              <p className="mt-4">This folder is empty</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="h-6 border-t dark:border-white/10 px-4 flex items-center justify-between text-[10px] text-gray-500">
        <div className="flex gap-4">
          <span>{items.length} items</span>
          <span>1.2 GB available</span>
        </div>
        <div className="flex gap-2">
          <List size={12} className="cursor-pointer hover:text-blue-500" />
          <Grid size={12} className="cursor-pointer text-blue-500" />
        </div>
      </div>
    </div>
  );
};

export default FileExplorer;
