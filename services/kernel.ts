
import { SystemStatus, WindowState, AppId, FileEntry, SystemSettings } from '../types';
import { INITIAL_FILES } from '../constants';

class Kernel {
  private static instance: Kernel;
  
  public readonly VERSION = "1.8.2 Aura";
  
  public cpuUsage: number = 4;
  public memoryUsed: number = 2.1;
  public memoryTotal: number = 16.0;
  
  private constructor() {}

  public static getInstance(): Kernel {
    if (!Kernel.instance) {
      Kernel.instance = new Kernel();
    }
    return Kernel.instance;
  }

  public getFileSystem(): FileEntry[] {
    const saved = localStorage.getItem('zenith_fs');
    if (saved) return JSON.parse(saved);
    return INITIAL_FILES;
  }

  public saveFileSystem(fs: FileEntry[]): void {
    localStorage.setItem('zenith_fs', JSON.stringify(fs));
  }

  public getSystemSettings(): SystemSettings {
    const saved = localStorage.getItem('zenith_settings');
    const userData = this.getUserData();
    const defaults: SystemSettings = {
      theme: 'dark',
      wallpaper: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=2000',
      userName: userData?.name || 'Administrator',
      userAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix',
      accentColor: '#8b5cf6',
      installedApps: ['explorer', 'settings', 'ai', 'store', 'terminal', 'browser', 'calculator', 'notepad', 'tictactoe'],
      language: 'en',
      wifiEnabled: true,
      connectedNetwork: 'Zenith_Air_5G'
    };

    if (saved) {
      return { ...defaults, ...JSON.parse(saved) };
    }
    return defaults;
  }

  public saveSettings(settings: any): void {
    localStorage.setItem('zenith_settings', JSON.stringify(settings));
  }

  public getUserData() {
    const saved = localStorage.getItem('zenith_user');
    return saved ? JSON.parse(saved) : null;
  }

  public setUserData(name: string, password: string): void {
    localStorage.setItem('zenith_user', JSON.stringify({ name, password }));
  }
}

export const kernel = Kernel.getInstance();
