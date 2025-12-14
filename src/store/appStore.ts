import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MapConfig } from '../types/map';

export type Language = 'zh-CN' | 'en-US' | 'ja-JP';
export type Theme = 'light' | 'dark';

interface AppState {
  language: Language;
  theme: Theme;
  mapConfig: MapConfig;
  sidebarCollapsed: boolean;

  // Actions
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  setMapConfig: (config: Partial<MapConfig>) => void;
  toggleSidebar: () => void;
}

const defaultMapConfig: MapConfig = {
  center: {
    longitude: 116.404,
    latitude: 39.915,
  },
  zoom: 12,
  apiKey: import.meta.env.VITE_AMAP_KEY || '',
  enableClustering: true,
  clusterRadius: 80,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'zh-CN',
      theme: 'light',
      mapConfig: defaultMapConfig,
      sidebarCollapsed: false,

      setLanguage: (language: Language) => {
        set({ language });
      },

      setTheme: (theme: Theme) => {
        set({ theme });
      },

      setMapConfig: (config: Partial<MapConfig>) => {
        set((state) => ({
          mapConfig: { ...state.mapConfig, ...config },
        }));
      },

      toggleSidebar: () => {
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        }));
      },
    }),
    {
      name: 'app-storage',
    }
  )
);
