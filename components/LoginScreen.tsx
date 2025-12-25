
import React, { useState } from 'react';
import { ArrowRight, Lock, User as UserIcon, ShieldCheck } from 'lucide-react';
import { kernel } from '../services/kernel';
import { useTranslation } from '../services/i18n';

interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [userData, setUserData] = useState(kernel.getUserData());
  const [isSetup, setIsSetup] = useState(!userData);
  const settings = kernel.getSystemSettings();
  const t = useTranslation(settings.language);
  
  // Setup fields
  const [setupName, setSetupName] = useState('');
  const [setupPass, setSetupPass] = useState('');
  
  // Login fields
  const [loginPass, setLoginPass] = useState('');
  const [error, setError] = useState(false);

  const handleSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (setupName.trim() && setupPass.trim()) {
      kernel.setUserData(setupName, setupPass);
      setUserData({ name: setupName, password: setupPass });
      setIsSetup(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPass === userData.password) {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  const bgUrl = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000';

  if (isSetup) {
    return (
      <div className="fixed inset-0 z-[9000] flex flex-col items-center justify-center bg-cover bg-center"
           style={{ backgroundImage: `url('${bgUrl}')` }}>
        <div className="absolute inset-0 bg-black/40 backdrop-blur-md" />
        
        <div className="relative z-10 w-full max-w-md p-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl animate-in zoom-in duration-500">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg">
              <ShieldCheck size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white">Create Your Account</h2>
            <p className="text-white/60 text-sm mt-1">Setup your Zenith OS credentials</p>
          </div>

          <form onSubmit={handleSetup} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70 ml-1 uppercase">Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Alex"
                  required
                  className="w-full bg-white/10 border border-white/20 text-white rounded-xl py-3 pl-10 pr-4 outline-none focus:bg-white/20 focus:border-blue-500 transition-all"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70 ml-1 uppercase">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input
                  type="password"
                  placeholder="Choose a password"
                  required
                  className="w-full bg-white/10 border border-white/20 text-white rounded-xl py-3 pl-10 pr-4 outline-none focus:bg-white/20 focus:border-blue-500 transition-all"
                  value={setupPass}
                  onChange={(e) => setSetupPass(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all mt-4"
            >
              Start Experience
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9000] flex flex-col items-center justify-center bg-cover bg-center transition-all duration-700"
         style={{ backgroundImage: `url('${bgUrl}')` }}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      
      <div className="relative z-10 flex flex-col items-center animate-in fade-in zoom-in duration-1000">
        <div className="w-32 h-32 rounded-full overflow-hidden mb-6 border-4 border-white/20 shadow-2xl bg-white/10 flex items-center justify-center">
          <img src={settings.userAvatar} alt="User avatar" className="w-full h-full object-cover" />
        </div>
        
        <h2 className="text-3xl font-semibold text-white mb-8">{t('welcome')}, {userData.name}</h2>
        
        <form onSubmit={handleLogin} className={`w-80 space-y-4 ${error ? 'animate-bounce' : ''}`}>
          <div className="relative group">
            <input
              type="password"
              placeholder={t('enterPassword')}
              autoFocus
              className={`w-full bg-white/20 backdrop-blur-md border ${error ? 'border-red-500' : 'border-white/30'} text-white placeholder-white/70 rounded-lg py-3 px-4 outline-none focus:bg-white/30 transition-all text-center shadow-xl`}
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-white/20 text-white transition-all"
            >
              <ArrowRight size={20} />
            </button>
          </div>
          
          <div className="flex justify-between items-center text-white/80 text-sm px-2">
            <button type="button" className="hover:text-white" onClick={() => { localStorage.removeItem('zenith_user'); window.location.reload(); }}>{t('resetUser')}</button>
            <button type="button" className="hover:text-white flex items-center gap-2">
              <Lock size={14} /> {t('options')}
            </button>
          </div>
        </form>
      </div>
      
      <div className="absolute bottom-12 right-12 text-white text-right drop-shadow-lg">
        <h1 className="text-6xl font-light mb-2">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</h1>
        <p className="text-xl font-medium">{new Date().toLocaleDateString(settings.language, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>
    </div>
  );
};

export default LoginScreen;
