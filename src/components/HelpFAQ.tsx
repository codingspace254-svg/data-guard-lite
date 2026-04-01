import React from 'react';
import { ArrowLeft, HelpCircle, Shield, Activity, Zap } from 'lucide-react';
import { useTranslation } from '../i18n/translations';
import { useDataStore } from '../store/useDataStore';

export function HelpFAQ({ onBack }: { onBack: () => void }) {
  const { settings } = useDataStore();
  const t = useTranslation(settings.language);

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] text-zinc-900 dark:text-zinc-100 relative pb-10">
      {/* Header with Background Image */}
      <div className="relative h-48 w-full bg-indigo-600 dark:bg-indigo-900 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-400 via-indigo-600 to-indigo-800 dark:from-indigo-700 dark:via-indigo-900 dark:to-[#121212] opacity-80" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent" />
        
        <div className="absolute top-0 left-0 right-0 z-10 px-4 py-3 flex items-center">
          <button 
            onClick={onBack}
            className="p-2 -ml-2 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-sm transition-colors flex items-center text-white"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span className="font-medium">{t('back') || 'Back'}</span>
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
          <h1 className="text-3xl font-bold text-white tracking-tight mb-1">Help & FAQ</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto bg-white dark:bg-[#121212] rounded-t-3xl -mt-6 relative z-20 p-6 sm:p-10 shadow-sm border-t border-zinc-100 dark:border-zinc-800 space-y-8">
        <header>
          <p className="text-zinc-500 dark:text-zinc-400 text-lg">Learn how to use DataGuard Lite and understand the permissions it requires.</p>
        </header>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center">
            <Activity className="w-6 h-6 mr-3 text-emerald-500" />
            Features
          </h2>
          
          <div className="space-y-4">
            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <h3 className="text-lg font-semibold mb-2">Dashboard & Data Monitoring</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                The Dashboard provides an overview of your mobile data usage based on your manual logs. You can set a monthly limit in Settings to track your progress and avoid overage charges.
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <h3 className="text-lg font-semibold mb-2">App Insights</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Insights show you which apps are consuming the most data based on your logged entries. This helps you identify data-hungry applications so you can restrict their background usage or use them only on Wi-Fi.
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <h3 className="text-lg font-semibold mb-2">Data Tips</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Data Tips provide actionable advice to reduce your data consumption. All tips are completely free to access. Click "Implement" to open the relevant Android settings page directly.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center">
            <Shield className="w-6 h-6 mr-3 text-indigo-500" />
            Privacy & Security
          </h2>
          
          <div className="space-y-4">
            <div className="bg-indigo-50 dark:bg-indigo-900/10 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
              <h3 className="text-lg font-semibold mb-2 text-indigo-900 dark:text-indigo-300">Data Privacy Guarantee</h3>
              <p className="text-indigo-700 dark:text-indigo-400/80">
                <strong>Your Data Stays Local:</strong> All data tracking and insights are processed and stored locally on your device. We DO NOT track your browsing history, read your messages, or access any personal content.
                <br /><br />
                <strong>No System Permissions Required:</strong> DataGuard Lite operates entirely within your browser, ensuring maximum privacy and security without requiring invasive system-level permissions.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center">
            <Zap className="w-6 h-6 mr-3 text-amber-500" />
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-4">
            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <h3 className="text-lg font-semibold mb-2">How accurate is the data tracking?</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                DataGuard Lite relies on the data usage you log manually. Its accuracy depends entirely on your inputs. Always use this as a guide and check your carrier's official app for exact billing metrics.
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <h3 className="text-lg font-semibold mb-2">Why do some "Implement" buttons not work?</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Android devices from different manufacturers (Samsung, Xiaomi, Google, etc.) have different settings menus. If a button cannot open the exact page, we provide manual step-by-step instructions instead.
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <h3 className="text-lg font-semibold mb-2">Is the app completely free?</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Yes, DataGuard Lite is completely free to use. All features, including data tracking, app insights, and data-saving tips, are available to all users without any paid subscriptions or premium tiers.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
