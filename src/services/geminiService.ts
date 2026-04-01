// We are using hardcoded tips for the web version to ensure stability.
// No external API calls are made.

export interface GeneratedTip {
  id: string;
  title: string;
  description: string;
  savings: string;
  impact: 'Low' | 'Medium' | 'High';
  iconName: string;
  guideParagraphs: string[];
  intentUrl?: string;
  manualInstructions?: string;
}

export interface GeneratedTipsResponse {
  basicTips: GeneratedTip[];
  networkTips: GeneratedTip[];
}

export async function generateDataTips(): Promise<GeneratedTipsResponse> {
  // Return a hardcoded list of real, high-quality tips to ensure stability and professional experience
  // without relying on an external API.
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        basicTips: [
          {
            id: "basic-1",
            title: "Enable Data Saver Mode",
            description: "Activate Android's built-in Data Saver to prevent most apps from using background data.",
            savings: "Up to 30%",
            impact: "High",
            iconName: "ShieldAlert",
            guideParagraphs: [
              "Data Saver is a built-in Android feature designed to help reduce data usage. When Data Saver is on, most apps and services that are in the background won't be able to use cellular data. Apps you're currently using can access data, but may do so less frequently.",
              "This helps reduce mobile data usage by preventing apps from silently downloading updates, syncing photos, or fetching new content when you aren't actively using them. It's one of the most effective ways to instantly cut down on unnecessary data consumption.",
              "You should enable this feature when you are nearing your monthly data limit, traveling internationally, or on a limited data plan. Note that you can whitelist specific essential apps (like messaging apps) to continue using background data even when Data Saver is active."
            ],
            intentUrl: "intent://settings#Intent;action=android.settings.DATA_SAVER_SETTINGS;end",
            manualInstructions: "Go to Settings > Network & internet > Data Saver, and toggle it on."
          },
          {
            id: "basic-2",
            title: "Disable Auto-Update over Cellular",
            description: "Prevent the Google Play Store from downloading app updates using your mobile data.",
            savings: "Up to 20%",
            impact: "High",
            iconName: "Download",
            guideParagraphs: [
              "App updates can be massive, sometimes hundreds of megabytes each. By default, the Google Play Store might be configured to update apps over any network, which can quickly drain your mobile data allowance.",
              "Changing this setting ensures that large app updates only happen when you are connected to a Wi-Fi network. This preserves your cellular data for essential tasks like browsing, messaging, and navigation.",
              "Enable this immediately if you have a limited data plan. The only downside is that you must connect to Wi-Fi regularly to ensure your apps stay up-to-date with the latest security patches and features."
            ],
            manualInstructions: "Open Google Play Store > Tap your profile icon > Settings > Network preferences > Auto-update apps > Select 'Over Wi-Fi only'."
          },
          {
            id: "basic-3",
            title: "Lower Video Streaming Quality",
            description: "Adjust settings in apps like YouTube and Netflix to stream at a lower resolution on mobile networks.",
            savings: "Up to 40%",
            impact: "High",
            iconName: "Video",
            guideParagraphs: [
              "Streaming high-definition (HD or 4K) video is one of the fastest ways to consume mobile data. A single hour of HD streaming can use up to 3GB of data, whereas standard definition (SD) uses only about 1GB.",
              "By forcing video streaming apps to default to a lower resolution (like 480p or 720p) when on cellular networks, you drastically reduce the amount of data transferred without completely sacrificing the viewing experience on a small mobile screen.",
              "This is highly recommended for anyone who watches videos on the go. Most streaming apps have a specific 'Data Saver' or 'Cellular Data Usage' setting within their own app menus."
            ],
            manualInstructions: "Open your streaming app (e.g., YouTube) > Settings > Video quality preferences > Set 'On mobile networks' to 'Data saver'."
          },
          {
            id: "basic-4",
            title: "Turn Off Autoplay Videos on Social Media",
            description: "Stop videos from automatically playing as you scroll through Facebook, Instagram, and X (Twitter).",
            savings: "Up to 15%",
            impact: "Medium",
            iconName: "PlaySquare",
            guideParagraphs: [
              "Social media platforms often preload and automatically play videos as they appear on your screen. This means you are downloading video data even for content you have no intention of watching.",
              "Disabling autoplay ensures that a video only downloads and plays when you explicitly tap on it. This significantly reduces background data consumption while browsing your feeds.",
              "You should enable this if you frequently use social media apps while away from Wi-Fi. You will need to adjust this setting individually within each social media app you use."
            ],
            manualInstructions: "Open the social media app > Settings > Media or Video settings > Find 'Autoplay' and set it to 'Never' or 'Wi-Fi only'."
          },
          {
            id: "basic-5",
            title: "Download Maps for Offline Use",
            description: "Save Google Maps areas to your device over Wi-Fi so you don't use data while navigating.",
            savings: "Up to 10%",
            impact: "Medium",
            iconName: "Map",
            guideParagraphs: [
              "Navigation apps constantly download map tiles, traffic data, and route information as you drive. While not as heavy as video streaming, this can add up during long road trips.",
              "Google Maps allows you to download specific areas or entire cities to your phone's local storage. When navigating within a downloaded area, the app uses your GPS chip (which doesn't use data) and the local map files, relying on cellular data only for live traffic updates if enabled.",
              "Do this before a long trip or if you commute through areas with poor cellular reception. Remember to update your offline maps periodically over Wi-Fi."
            ],
            manualInstructions: "Open Google Maps > Tap your profile icon > Offline maps > 'Select your own map' > Choose the area and tap 'Download'."
          }
        ],
        networkTips: [
          {
            id: "network-1",
            title: "Set a Billing Cycle and Data Warning",
            description: "Configure Android to track your data exactly according to your carrier's billing cycle and warn you before you run out.",
            savings: "Awareness",
            impact: "High",
            iconName: "AlertTriangle",
            guideParagraphs: [
              "The most fundamental step in data management is knowing exactly how much you've used. Android has a built-in tracker, but it's useless if it doesn't align with your carrier's billing dates.",
              "By setting your specific billing cycle start date, Android will accurately track your monthly usage. You can then set a 'Data warning' (e.g., at 80% of your limit) to alert you, and a 'Data limit' that completely disables cellular data to prevent overage charges.",
              "This is essential for anyone on a capped data plan. It acts as a fail-safe against unexpected background downloads."
            ],
            intentUrl: "intent://settings#Intent;action=android.settings.DATA_USAGE_SETTINGS;end",
            manualInstructions: "Go to Settings > Network & internet > Mobile network > Data warning & limit > Set your billing cycle, warning, and limit."
          },
          {
            id: "network-2",
            title: "Restrict Mobile Hotspot Usage",
            description: "Secure your mobile hotspot and use Data Saver when sharing your connection with other devices.",
            savings: "Up to 50%",
            impact: "High",
            iconName: "Share2",
            guideParagraphs: [
              "Sharing your cellular connection via Mobile Hotspot is incredibly convenient, but connected devices (like laptops or tablets) often treat the hotspot as a standard, unlimited Wi-Fi connection. They may immediately begin downloading massive OS updates or syncing cloud files.",
              "To prevent this, always secure your hotspot with a strong password. More importantly, configure the connected devices to treat the Wi-Fi network as a 'Metered Connection'. This tells the laptop or tablet to pause background updates while connected to your phone.",
              "Be extremely cautious when using a hotspot. Monitor your usage closely, and turn the hotspot off immediately when you are finished."
            ],
            intentUrl: "intent://settings#Intent;action=android.settings.WIRELESS_SETTINGS;end",
            manualInstructions: "Go to Settings > Network & internet > Hotspot & tethering. On the connected Windows/Mac device, set the Wi-Fi network as 'Metered'."
          },
          {
            id: "network-3",
            title: "Prefer 4G/LTE over 5G for Background Tasks",
            description: "Understand how 5G affects data consumption and battery life.",
            savings: "Variable",
            impact: "Low",
            iconName: "Smartphone",
            guideParagraphs: [
              "5G networks offer incredible speeds, but this speed can be a double-edged sword. Because data transfers so quickly, high-bandwidth apps (like video streaming) might automatically default to their absolute highest quality settings, consuming more data than they would on a 4G network.",
              "While you shouldn't necessarily disable 5G entirely, being aware of this behavior is important. If you find your data draining unusually fast after upgrading to a 5G phone, it's often because apps are taking advantage of the increased bandwidth.",
              "If you are critically low on data, forcing your phone to use 4G/LTE can sometimes throttle the maximum speed, indirectly forcing apps to use lower quality settings and saving data."
            ],
            intentUrl: "intent://settings#Intent;action=android.settings.NETWORK_OPERATOR_SETTINGS;end",
            manualInstructions: "Go to Settings > Network & internet > Mobile network > Preferred network type > Select 'LTE' or '4G'."
          },
          {
            id: "network-4",
            title: "Reset Network Statistics Regularly",
            description: "Keep your data tracking accurate by monitoring specific periods or troubleshooting rogue apps.",
            savings: "Awareness",
            impact: "Low",
            iconName: "RefreshCw",
            guideParagraphs: [
              "Sometimes, it's difficult to identify which app is currently draining your data if you are looking at statistics accumulated over an entire month.",
              "If you suspect a rogue app is consuming data right now, note your current total usage, or reset the statistics if your phone allows it. Use the phone normally for a few hours, then check the stats again. This isolates the data usage to a specific timeframe, making it easier to identify the culprit.",
              "Use this technique alongside the DataGuard Lite Insights tab to pinpoint exactly when and where your data is going."
            ],
            intentUrl: "intent://settings#Intent;action=android.settings.DATA_USAGE_SETTINGS;end",
            manualInstructions: "Go to Settings > Network & internet > Mobile network > App data usage to view current statistics."
          }
        ]
      });
    }, 800); // Simulate network delay
  });
}
