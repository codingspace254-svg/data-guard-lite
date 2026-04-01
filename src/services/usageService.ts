import { AppUsageEntry } from '../store/useDataStore';

export interface UsagePermissionResult {
  granted: boolean;
  message?: string;
}

export const isNativeEnvironment = () => {
  return !!(window as any).cordova || !!(window as any).Capacitor;
};

// Mock data for web environment
const MOCK_APPS = [
  { name: 'Instagram', mb: 450 },
  { name: 'YouTube', mb: 850 },
  { name: 'WhatsApp', mb: 120 },
  { name: 'Chrome', mb: 340 },
  { name: 'Spotify', mb: 210 },
  { name: 'TikTok', mb: 620 },
  { name: 'Maps', mb: 85 },
];

export const checkUsagePermission = async (): Promise<boolean> => {
  if (!isNativeEnvironment()) {
    // For web preview, we simulate based on local storage or just return false initially
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(false);
      }, 500);
    });
  }
  
  try {
    // Attempt to use a Cordova plugin for Usage Stats
    if ((window as any).cordova?.plugins?.UsageStats) {
      return await new Promise((resolve) => {
        (window as any).cordova.plugins.UsageStats.checkPermission(
          (res: any) => resolve(res === 'GRANTED' || res === true), 
          () => resolve(false)
        );
      });
    }
  } catch (e) {
    console.error('Native permission check failed', e);
  }
  return false;
};

export const requestUsagePermission = async (): Promise<UsagePermissionResult> => {
  if (!isNativeEnvironment()) {
    return new Promise((resolve) => {
      // Simulate a delay for the user interacting with settings
      setTimeout(() => {
        // For the sake of the web demo, we'll pretend they granted it if they click the button
        resolve({ granted: true, message: 'Simulated permission grant for web environment.' });
      }, 1500);
    });
  }

  try {
    if ((window as any).cordova?.plugins?.UsageStats) {
      return await new Promise((resolve) => {
        (window as any).cordova.plugins.UsageStats.requestPermission(
          () => resolve({ granted: true }),
          (err: any) => resolve({ granted: false, message: err?.toString() || 'Permission denied.' })
        );
      });
    }
  } catch (e) {
    console.error('Failed to request native permission', e);
  }
  return { granted: false, message: 'Native plugin not implemented or not found.' };
};

export const openDeviceSettings = async (): Promise<void> => {
  if (!isNativeEnvironment()) {
    // We use a custom modal or alert in web since we can't open native settings
    alert("Web Preview Limitation: In a compiled Android APK, this button will open the Android 'Usage Access' settings screen. Browsers cannot open device settings.");
    return;
  }
  
  try {
    if ((window as any).cordova?.plugins?.settings) {
      (window as any).cordova.plugins.settings.open("usage_access", () => {}, () => {});
    } else if ((window as any).cordova?.plugins?.UsageStats) {
      (window as any).cordova.plugins.UsageStats.requestPermission();
    }
  } catch (e) {
    console.error('Failed to open native settings', e);
  }
};

export const fetchAppUsage = async (): Promise<AppUsageEntry[]> => {
  if (!isNativeEnvironment()) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const today = new Date().toISOString().split('T')[0];
        const entries: AppUsageEntry[] = MOCK_APPS.map(app => ({
          id: window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
          date: today,
          appName: app.name,
          amountMB: app.mb + Math.floor(Math.random() * 50) // Add some randomness
        }));
        resolve(entries);
      }, 1500); // Increased delay to show off the skeleton loader
    });
  }

  try {
    if ((window as any).cordova?.plugins?.UsageStats) {
      return await new Promise((resolve) => {
        (window as any).cordova.plugins.UsageStats.getDailyUsage((stats: any[]) => {
          const today = new Date().toISOString().split('T')[0];
          const entries = stats.map((stat: any) => ({
            id: window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
            date: today,
            appName: stat.appName || stat.packageName,
            amountMB: Math.round(stat.totalBytes / (1024 * 1024))
          }));
          resolve(entries);
        }, () => resolve([]));
      });
    }
  } catch (e) {
    console.error('Failed to fetch native usage stats', e);
  }
  return [];
};
