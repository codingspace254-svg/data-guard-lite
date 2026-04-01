export interface AppUsageData {
  packageName: string;
  appName: string;
  iconUrl?: string; // base64 or url
  dataUsageMB: number;
}

export interface NativeBridge {
  requestUsagePermission: () => void;
  hasUsagePermission: () => boolean;
  getInstalledAppsUsage: () => string; // JSON string of AppUsageData[]
}

declare global {
  interface Window {
    Android?: NativeBridge;
  }
}

// Mock data for web environment
const MOCK_APPS: AppUsageData[] = [
  { packageName: 'com.android.chrome', appName: 'Chrome', dataUsageMB: 1250.5 },
  { packageName: 'com.google.android.youtube', appName: 'YouTube', dataUsageMB: 3420.2 },
  { packageName: 'com.whatsapp', appName: 'WhatsApp', dataUsageMB: 512.8 },
  { packageName: 'com.instagram.android', appName: 'Instagram', dataUsageMB: 2100.0 },
  { packageName: 'com.facebook.katana', appName: 'Facebook', dataUsageMB: 850.3 },
];

let mockPermissionGranted = false;

export const requestUsagePermission = (): void => {
  if (window.Android) {
    window.Android.requestUsagePermission();
  } else {
    console.log("Native bridge not found. Mocking permission request.");
    // Simulate user granting permission after a short delay
    setTimeout(() => {
      mockPermissionGranted = true;
      // Dispatch a custom event to notify the app that permission was granted
      window.dispatchEvent(new Event('usagePermissionGranted'));
    }, 1000);
  }
};

export const hasUsagePermission = (): boolean => {
  if (window.Android) {
    return window.Android.hasUsagePermission();
  }
  return mockPermissionGranted;
};

export const getInstalledAppsUsage = (): AppUsageData[] => {
  if (window.Android) {
    try {
      const dataString = window.Android.getInstalledAppsUsage();
      return JSON.parse(dataString);
    } catch (e) {
      console.error("Failed to parse app usage data from native bridge", e);
      return [];
    }
  }
  
  if (!mockPermissionGranted) {
    return [];
  }
  
  return MOCK_APPS;
};
