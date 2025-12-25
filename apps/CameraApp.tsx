
import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCcw, Circle } from 'lucide-react';
import { kernel } from '../services/kernel';
// Import FileEntry type to fix typing error in capturePhoto
import { FileEntry } from '../types';

const CameraApp: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Unable to access camera. Please check permissions.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setFlash(true);
    setTimeout(() => setFlash(false), 150);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      
      // Save to virtual filesystem
      const fs = kernel.getFileSystem();
      const fileName = `Capture_${new Date().getTime()}.png`;
      
      // Fix: Explicitly type newFile as FileEntry to resolve type mismatch with 'type' property
      const newFile: FileEntry = {
        id: Math.random().toString(36).substr(2, 9),
        name: fileName,
        type: 'file',
        content: dataUrl,
        parentId: '2' // Pictures folder
      };
      
      kernel.saveFileSystem([...fs, newFile]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-white overflow-hidden relative">
      {error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <Camera size={48} className="text-gray-600 mb-4" />
          <p className="text-gray-400">{error}</p>
          <button 
            onClick={startCamera}
            className="mt-4 px-6 py-2 bg-blue-600 rounded-full hover:bg-blue-500 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="flex-1 relative flex items-center justify-center bg-zinc-900">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="max-h-full max-w-full scale-x-[-1]"
            />
            {flash && <div className="absolute inset-0 bg-white animate-fade-out" />}
          </div>

          <div className="h-24 bg-zinc-950 flex items-center justify-center gap-12 border-t border-white/5">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-colors">
              <RefreshCcw size={20} />
            </div>
            
            <button 
              onClick={capturePhoto}
              className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center group active:scale-90 transition-all"
            >
              <div className="w-12 h-12 rounded-full bg-white group-hover:scale-95 transition-transform" />
            </button>

            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-colors">
              <div className="w-6 h-6 rounded bg-blue-500 opacity-50" />
            </div>
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
        </>
      )}
    </div>
  );
};

export default CameraApp;
