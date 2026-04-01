import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowRight, Activity, PieChart, Lightbulb, Smartphone, Zap, Lock } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import { useTranslation } from '../i18n/translations';

export function Splash() {
  const { updateSettings } = useDataStore();

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-[#121212] overflow-y-auto">
      {/* Hero Section */}
      <div className="relative min-h-[80vh] flex flex-col items-center justify-center text-center p-6">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-white to-white dark:from-indigo-900/20 dark:via-[#121212] dark:to-[#121212]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white dark:via-zinc-900/50 dark:to-[#121212]" />
        </div>
        
        <div className="relative z-10 flex flex-col items-center max-w-md mx-auto pt-20">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-24 h-24 bg-indigo-600 rounded-[2rem] flex items-center justify-center mb-8 shadow-2xl shadow-indigo-500/50"
          >
            <ShieldCheck className="w-12 h-12 text-white" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl font-extrabold tracking-tight mb-6 text-zinc-900 dark:text-white"
          >
            Data Guard Lite
          </motion.h1>
          
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-zinc-600 dark:text-zinc-300 mb-10 leading-relaxed"
          >
            Take control of your mobile data. Track usage, identify data-hungry apps, and save money with smart insights.
          </motion.p>
        </div>
      </div>

      {/* Key Features Section */}
      <div className="relative z-10 py-16 px-6 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="max-w-md mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-zinc-900 dark:text-white">Key Features</h2>
          
          <div className="space-y-8">
            <FeatureItem 
              icon={<Activity className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />}
              title="Real-time Tracking"
              description="Monitor your daily and monthly data usage with precision. Set limits and receive alerts before you run out."
            />
            <FeatureItem 
              icon={<PieChart className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
              title="App Insights"
              description="Discover exactly which apps are consuming your data. View detailed breakdowns with recognizable app icons."
            />
            <FeatureItem 
              icon={<Lightbulb className="w-6 h-6 text-amber-600 dark:text-amber-400" />}
              title="Smart Tips"
              description="Get actionable, personalized tips to reduce background data usage and optimize your device settings."
            />
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="relative z-10 py-16 px-6">
        <div className="max-w-md mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-zinc-900 dark:text-white">Why Use Data Guard?</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <BenefitCard icon={<Smartphone />} title="Save Money" desc="Avoid costly overage charges." />
            <BenefitCard icon={<Zap />} title="Fast & Light" desc="Optimized for performance." />
            <BenefitCard icon={<ShieldCheck />} title="Stay Secure" desc="100% local processing." />
            <BenefitCard icon={<Lock />} title="Private" desc="No tracking or data selling." />
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative z-10 py-12 px-6 bg-indigo-600 dark:bg-indigo-900/40 text-center">
        <div className="max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-white mb-6">Ready to take control?</h2>
          <button 
            className="w-full h-14 text-lg font-semibold rounded-2xl bg-white text-indigo-600 hover:bg-zinc-100 border-none shadow-xl flex items-center justify-center transition-colors"
            onClick={() => updateSettings({ hasSeenSplash: true })}
          >
            Get Started <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex gap-4">
      <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-800 shadow-sm border border-zinc-100 dark:border-zinc-700 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">{title}</h3>
        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function BenefitCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-700/50 text-center flex flex-col items-center">
      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-3 text-indigo-600 dark:text-indigo-400">
        {icon}
      </div>
      <h4 className="font-semibold text-zinc-900 dark:text-white mb-1">{title}</h4>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{desc}</p>
    </div>
  );
}
