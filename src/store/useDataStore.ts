import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { GeneratedTipsResponse } from '../services/geminiService';

export interface DataEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amountMB: number;
}

export interface AppUsageEntry {
  id: string;
  date: string; // YYYY-MM-DD
  appName: string;
  amountMB: number;
}

export interface UserSettings {
  monthlyLimitMB: number;
  dailyLimitMB: number;
  alertThresholds: number[]; // e.g., [50, 75, 90]
  darkMode: boolean;
  language: 'en' | 'sw';
  privacyAccepted: boolean;
  hasSeenSplash: boolean;
  usagePermissionGranted: boolean | null;
}

const DEFAULT_SETTINGS: UserSettings = {
  monthlyLimitMB: 5000, // 5GB default
  dailyLimitMB: 500, // 500MB default
  alertThresholds: [50, 75, 90],
  darkMode: false,
  language: 'en',
  privacyAccepted: false,
  hasSeenSplash: false,
  usagePermissionGranted: null,
};

interface DataStoreState {
  entries: DataEntry[];
  appEntries: AppUsageEntry[];
  settings: UserSettings;
  tipsData: GeneratedTipsResponse | null;
  activeTipId: string | null;
  
  addEntry: (amountMB: number, date?: string) => void;
  addAppEntry: (appName: string, amountMB: number, date?: string) => void;
  setAppEntries: (entries: AppUsageEntry[]) => void;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  setTipsData: (tips: GeneratedTipsResponse | null) => void;
  setActiveTipId: (id: string | null) => void;
  resetData: () => void;
}

// Safe storage wrapper to prevent SecurityError in iframes
const safeStorage = {
  getItem: (name: string) => {
    try {
      return localStorage.getItem(name);
    } catch (e) {
      console.warn('localStorage access denied', e);
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      localStorage.setItem(name, value);
    } catch (e) {
      console.warn('localStorage access denied', e);
    }
  },
  removeItem: (name: string) => {
    try {
      localStorage.removeItem(name);
    } catch (e) {
      console.warn('localStorage access denied', e);
    }
  },
};

export const useDataStore = create<DataStoreState>()(
  persist(
    (set, get) => ({
      entries: [],
      appEntries: [],
      settings: DEFAULT_SETTINGS,
      tipsData: null,
      activeTipId: null,

      addEntry: (amountMB: number, date: string = new Date().toISOString().split('T')[0]) => {
        set((state) => {
          const existing = state.entries.find((e) => e.date === date);
          if (existing) {
            return {
              entries: state.entries.map((e) =>
                e.date === date ? { ...e, amountMB: e.amountMB + amountMB } : e
              )
            };
          }
          return {
            entries: [...state.entries, { id: window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(2, 15), date, amountMB }]
          };
        });
      },

      addAppEntry: (appName: string, amountMB: number, date: string = new Date().toISOString().split('T')[0]) => {
        set((state) => {
          const existing = state.appEntries.find((e) => e.date === date && e.appName === appName);
          let newAppEntries;
          if (existing) {
            newAppEntries = state.appEntries.map((e) =>
              (e.date === date && e.appName === appName) ? { ...e, amountMB: e.amountMB + amountMB } : e
            );
          } else {
            newAppEntries = [...state.appEntries, { id: window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(2, 15), date, appName, amountMB }];
          }
          
          // Also add to total daily entry
          const existingEntry = state.entries.find((e) => e.date === date);
          let newEntries;
          if (existingEntry) {
            newEntries = state.entries.map((e) =>
              e.date === date ? { ...e, amountMB: e.amountMB + amountMB } : e
            );
          } else {
            newEntries = [...state.entries, { id: window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(2, 15), date, amountMB }];
          }
          
          return { appEntries: newAppEntries, entries: newEntries };
        });
      },

      setAppEntries: (entries: AppUsageEntry[]) => set({ appEntries: entries }),

      updateSettings: (newSettings: Partial<UserSettings>) => {
        set((state) => {
          const updatedSettings = { ...state.settings, ...newSettings };
          
          // Apply dark mode immediately
          if (updatedSettings.darkMode) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          
          return { settings: updatedSettings };
        });
      },

      setTipsData: (tips: GeneratedTipsResponse | null) => set({ tipsData: tips }),
      
      setActiveTipId: (id: string | null) => set({ activeTipId: id }),

      resetData: () => set({
        entries: [],
        appEntries: [],
        settings: DEFAULT_SETTINGS,
        tipsData: null,
        activeTipId: null
      }),
    }),
    {
      name: 'dataguard-storage',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        entries: state.entries,
        appEntries: state.appEntries,
        settings: state.settings,
        tipsData: state.tipsData,
        activeTipId: state.activeTipId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Apply dark mode on load
          if (state.settings?.darkMode) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          
          // Ensure settings has all default properties
          state.settings = { ...DEFAULT_SETTINGS, ...state.settings };
          if (!Array.isArray(state.settings.alertThresholds)) {
            state.settings.alertThresholds = DEFAULT_SETTINGS.alertThresholds;
          }
          
          // Invalidate old tips cache
          if (state.tipsData) {
            if (
              (state.tipsData.basicTips?.[0] && !state.tipsData.basicTips[0].guideParagraphs) ||
              (!state.tipsData.networkTips)
            ) {
              state.tipsData = null;
            }
          }
        }
      },
    }
  )
);
