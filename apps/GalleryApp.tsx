
import React, { useState, useEffect } from 'react';
import { ImageIcon, X, Trash2, Maximize2 } from 'lucide-react';
import { kernel } from '../services/kernel';
import { FileEntry } from '../types';

const GalleryApp: React.FC = () => {
  const [images, setImages] = useState<FileEntry[]>([]);
  const [selectedImage, setSelectedImage] = useState<FileEntry | null>(null);

  useEffect(() => {
    refreshGallery();
    const interval = setInterval(refreshGallery, 2000);
    return () => clearInterval(interval);
  }, []);

  const refreshGallery = () => {
    const fs = kernel.getFileSystem();
    // Filter files in "Pictures" folder (parentId: '2') that look like images
    const foundImages = fs.filter(f => f.parentId === '2' && f.content?.startsWith('data:image'));
    setImages(foundImages.reverse()); // Newest first
  };

  const deleteImage = (id: string) => {
    const fs = kernel.getFileSystem();
    kernel.saveFileSystem(fs.filter(f => f.id !== id));
    setSelectedImage(null);
    refreshGallery();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#0c0c0c] text-slate-900 dark:text-white">
      <div className="p-4 border-b dark:border-white/10 flex items-center justify-between bg-white dark:bg-white/5">
        <div className="flex items-center gap-2">
          <ImageIcon size={20} className="text-indigo-500" />
          <h2 className="font-semibold">Gallery</h2>
        </div>
        <span className="text-xs text-gray-500">{images.length} photos</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {images.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30">
            <ImageIcon size={64} strokeWidth={1} />
            <p className="mt-4">No photos found in Pictures</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {images.map(img => (
              <div 
                key={img.id}
                onClick={() => setSelectedImage(img)}
                className="aspect-square relative group rounded-lg overflow-hidden border dark:border-white/10 cursor-pointer hover:ring-2 ring-indigo-500 transition-all"
              >
                <img 
                  src={img.content} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                  alt={img.name} 
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
          <div className="h-16 flex items-center justify-between px-6 text-white bg-black/50">
            <span className="text-sm font-medium">{selectedImage.name}</span>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => deleteImage(selectedImage.id)}
                className="p-2 hover:bg-white/10 rounded-full text-red-400 transition-colors"
                title="Delete"
              >
                <Trash2 size={20} />
              </button>
              <button 
                onClick={() => setSelectedImage(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center p-8">
            <img 
              src={selectedImage.content} 
              className="max-h-full max-w-full rounded shadow-2xl animate-in zoom-in-95 duration-300" 
              alt="Fullscreen"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryApp;
