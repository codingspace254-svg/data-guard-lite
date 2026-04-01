import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Activity, PieChart, Lightbulb, Smartphone, Zap, Lock, ChevronRight, Star, ArrowRight } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import { useTranslation } from '../i18n/translations';
import { Button } from './ui';

export function Home({ onNavigate }: { onNavigate?: (tab: 'dashboard' | 'insights' | 'tips' | 'settings') => void }) {
  const { settings } = useDataStore();
  const t = useTranslation(settings.language);

  return (
    <div className="flex flex-col bg-white dark:bg-[#121212] rounded-3xl overflow-hidden shadow-sm border border-zinc-200 dark:border-zinc-800 pb-8">
      {/* Hero Section with Offline SVG Background */}
      <div className="relative min-h-[45vh] flex flex-col items-center justify-center text-center p-6 overflow-hidden">
        {/* Abstract SVG Background */}
        <div className="absolute inset-0 z-0 opacity-20 dark:opacity-10 pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" className="text-indigo-600" />
              </pattern>
              <radialGradient id="glow" cx="50%" cy="0%" r="70%">
                <stop offset="0%" stopColor="currentColor" className="text-indigo-500" stopOpacity="0.5" />
                <stop offset="100%" stopColor="currentColor" className="text-transparent" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <rect width="100%" height="100%" fill="url(#glow)" />
            <circle cx="80%" cy="20%" r="150" fill="currentColor" className="text-purple-500" opacity="0.3" filter="blur(40px)" />
            <circle cx="20%" cy="80%" r="200" fill="currentColor" className="text-indigo-500" opacity="0.2" filter="blur(60px)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col items-center max-w-md mx-auto pt-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[1.5rem] flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/30 border border-white/20"
          >
            <ShieldCheck className="w-10 h-10 text-white" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl font-extrabold tracking-tight mb-3 text-zinc-900 dark:text-white"
          >
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">Data Guard Lite</span>
          </motion.h1>
          
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed mb-8"
          >
            Your intelligent companion for mobile data management. Track usage, identify data-hungry apps, and save money effortlessly.
          </motion.p>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full"
          >
            <Button 
              variant="primary" 
              className="w-full h-12 text-base font-semibold shadow-lg shadow-indigo-500/25"
              onClick={() => onNavigate?.('dashboard')}
            >
              Get Started <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Quick Stats / Interactive Section */}
      <div className="relative z-10 -mt-6 px-6">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-lg border border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Star className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 dark:text-white">Pro Tips Available</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Optimize your device today</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="rounded-full w-10 h-10 p-0" onClick={() => onNavigate?.('tips')} aria-label="View Pro Tips">
            <ChevronRight className="w-5 h-5 text-zinc-400" />
          </Button>
        </div>
      </div>

      {/* Key Features Section */}
      <div className="relative z-10 py-10 px-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Powerful Features</h2>
          </div>
          
          <div className="space-y-4">
            <FeatureCard 
              icon={<Activity className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />}
              title="Real-time Tracking"
              description="Monitor your daily and monthly data usage with precision. Set limits and receive alerts."
              onClick={() => onNavigate?.('dashboard')}
            />
            <FeatureCard 
              icon={<PieChart className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
              title="App Insights"
              description="Discover exactly which apps are consuming your data. View detailed breakdowns."
              onClick={() => onNavigate?.('insights')}
            />
            <FeatureCard 
              icon={<Lightbulb className="w-6 h-6 text-amber-600 dark:text-amber-400" />}
              title="Smart Tips"
              description="Get actionable, personalized tips to reduce background data usage."
              onClick={() => onNavigate?.('tips')}
            />
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="relative z-10 py-6 px-6 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800">
        <div className="max-w-md mx-auto">
          <h2 className="text-sm font-bold text-center mb-6 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Why Choose Us</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <BenefitCard icon={<Smartphone className="w-5 h-5" />} title="Save Money" desc="Avoid overage charges" />
            <BenefitCard icon={<Zap className="w-5 h-5" />} title="Fast & Light" desc="Optimized performance" />
            <BenefitCard icon={<ShieldCheck className="w-5 h-5" />} title="Secure" desc="100% local processing" />
            <BenefitCard icon={<Lock className="w-5 h-5" />} title="Private" desc="No data selling" />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, onClick }: { icon: React.ReactNode, title: string, description: string, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="flex gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer group"
    >
      <div className="w-12 h-12 rounded-xl bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-1 flex items-center justify-between">
          {title}
          <ChevronRight className="w-4 h-4 text-zinc-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function BenefitCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-white dark:bg-zinc-800 p-4 rounded-xl border border-zinc-100 dark:border-zinc-700/50 text-center flex flex-col items-center shadow-sm">
      <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center mb-3 text-indigo-600 dark:text-indigo-400">
        {icon}
      </div>
      <h4 className="font-semibold text-sm text-zinc-900 dark:text-white mb-1">{title}</h4>
      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{desc}</p>
    </div>
  );
}
