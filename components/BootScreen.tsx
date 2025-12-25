
import React, { useEffect, useState } from 'react';
import { kernel } from '../services/kernel';
import { useTranslation } from '../services/i18n';

interface BootScreenProps {
  onBootComplete: () => void;
}

const BootScreen: React.FC<BootScreenProps> = ({ onBootComplete }) => {
  const [stage, setStage] = useState(0);
  const settings = kernel.getSystemSettings();
  const t = useTranslation(settings.language);

  useEffect(() => {
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 1000));
      setStage(1); // Hardware checking
      await new Promise(r => setTimeout(r, 1500));
      setStage(2); // Loading Kernel
      await new Promise(r => setTimeout(r, 1200));
      setStage(3); // Finalizing
      await new Promise(r => setTimeout(r, 800));
      onBootComplete();
    };
    sequence();
  }, [onBootComplete]);

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white z-[9999]">
      <div className="relative mb-12">
        <div className="w-24 h-24 border-4 border-white/20 rounded-xl rotate-45 animate-pulse flex items-center justify-center">
          <div className="w-12 h-12 bg-white rounded-sm"></div>
        </div>
      </div>
      <div className="text-center">
        <h1 className="text-3xl font-light tracking-[0.2em] mb-4">ZENITH OS</h1>
        <div className="h-1 w-48 bg-white/10 rounded-full overflow-hidden relative">
          <div 
            className="absolute top-0 left-0 h-full bg-white transition-all duration-1000 ease-out"
            style={{ width: `${(stage + 1) * 25}%` }}
          />
        </div>
        <p className="mt-4 text-white/40 text-sm font-mono uppercase tracking-widest">
          {stage === 0 && t('bootBios')}
          {stage === 1 && t('bootHardware')}
          {stage === 2 && t('bootFs')}
          {stage === 3 && t('bootUi')}
        </p>
      </div>
    </div>
  );
};

export default BootScreen;
