
export enum SystemStatus {
  OFF = 'OFF',
  BOOTING = 'BOOTING',
  LOGIN = 'LOGIN',
  RUNNING = 'RUNNING',
  SHUTTING_DOWN = 'SHUTTING_DOWN'
}

export type AppId = 'explorer' | 'settings' | 'terminal' | 'notepad' | 'ai' | 'browser' | 'snake' | 'camera' | 'gallery' | 'digminer' | 'calculator' | 'store' | 'tictactoe';

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: { x: number, y: number };
  size: { width: number, height: number };
}

export interface FileEntry {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  parentId: string | null;
  icon?: string;
}

export interface SystemSettings {
  theme: 'dark' | 'light';
  wallpaper: string;
  userName: string;
  userAvatar: string;
  accentColor: string;
  installedApps: AppId[];
  language: 'en' | 'ru' | 'es';
  wifiEnabled: boolean;
  connectedNetwork: string | null;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
}
