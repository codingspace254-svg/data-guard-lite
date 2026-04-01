import React, { useState, useEffect } from 'react';
import { Home as HomeView } from './components/Home';
import { Dashboard } from './components/Dashboard';
import { Insights } from './components/Insights';
import { DataTips } from './components/DataTips';
import { Settings } from './components/Settings';
import { LegalPage } from './components/LegalPage';
import { HelpFAQ } from './components/HelpFAQ';
import { SupportContact } from './components/SupportContact';
import { Splash } from './components/Splash';
import { Home, PieChart, Lightbulb, Settings as SettingsIcon, Activity } from 'lucide-react';
import { useDataStore } from './store/useDataStore';
import { cn } from './utils/cn';
import { useTranslation } from './i18n/translations';

import { generateDataTips } from './services/geminiService';

type Tab = 'home' | 'dashboard' | 'insights' | 'tips' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [activePage, setActivePage] = useState<'main' | 'privacy' | 'terms' | 'help' | 'support'>('main');
  const [isCordova, setIsCordova] = useState(false);
  const { settings, tipsData, setTipsData } = useDataStore();
  const t = useTranslation(settings.language);

  // Still support URL params for direct links if needed
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const page = urlParams.get('page');
    if (page === 'privacy-policy') setActivePage('privacy');
    if (page === 'terms-of-service') setActivePage('terms');
    if (page === 'help') setActivePage('help');
  }, []);

  useEffect(() => {
    // Generate tips if they don't exist
    if (!tipsData) {
      generateDataTips().then(newTips => {
        setTipsData(newTips);
      }).catch(err => {
        console.error("Failed to generate initial tips:", err);
      });
    }
  }, []);

  const handleNavigate = (tab: Tab) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
    }
  };

  useEffect(() => {
    // Initialize Cordova when the app loads
    document.addEventListener('deviceready', () => {
      setIsCordova(true);
    }, false);
    
    // Fallback for web environment
    if ((window as any).cordova) {
      setIsCordova(true);
    }
  }, []);

  // Apply dark mode class to html element
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  if (activePage === 'privacy') {
    return <LegalPage type="privacy" onBack={() => setActivePage('main')} />;
  }

  if (activePage === 'terms') {
    return <LegalPage type="terms" onBack={() => setActivePage('main')} />;
  }

  if (activePage === 'help') {
    return <HelpFAQ onBack={() => setActivePage('main')} />;
  }

  if (activePage === 'support') {
    return <SupportContact onBack={() => setActivePage('main')} onOpenHelp={() => setActivePage('help')} />;
  }

  if (!settings.hasSeenSplash) {
    return <Splash />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeView onNavigate={handleNavigate} />;
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'insights':
        return <Insights />;
      case 'tips':
        return <DataTips />;
      case 'settings':
        return <Settings onOpenLegal={(page) => setActivePage(page)} />;
      default:
        return <HomeView onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121212] text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      <main className="max-w-md mx-auto px-4 min-h-screen relative pb-36 pt-4">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className={cn(
        "fixed left-0 right-0 z-40 bg-[#f8f9fa]/90 dark:bg-[#1e1e1e]/90 backdrop-blur-xl border-t border-zinc-200/50 dark:border-zinc-800/50 pb-safe",
        isCordova ? "bottom-[50px]" : "bottom-0"
      )}>
        <div className="max-w-md mx-auto px-4 h-20 flex items-center justify-between">
          <NavItem 
            icon={<Home className="w-6 h-6" />} 
            label={t('home') || 'Home'} 
            isActive={activeTab === 'home'} 
            onClick={() => handleNavigate('home')} 
          />
          <NavItem 
            icon={<Activity className="w-6 h-6" />} 
            label={t('dashboard')} 
            isActive={activeTab === 'dashboard'} 
            onClick={() => handleNavigate('dashboard')} 
          />
          <NavItem 
            icon={<PieChart className="w-6 h-6" />} 
            label={t('insights')} 
            isActive={activeTab === 'insights'} 
            onClick={() => handleNavigate('insights')} 
          />
          <NavItem 
            icon={<Lightbulb className="w-6 h-6" />} 
            label={t('tips')} 
            isActive={activeTab === 'tips'} 
            onClick={() => handleNavigate('tips')} 
          />
          <NavItem 
            icon={<SettingsIcon className="w-6 h-6" />} 
            label={t('settings')} 
            isActive={activeTab === 'settings'} 
            onClick={() => handleNavigate('settings')} 
          />
        </div>
      </nav>
    </div>
  );
}

function NavItem({ 
  icon, 
  label, 
  isActive, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  isActive: boolean; 
  onClick: () => void;
}) {
  return (
    <button 
      onClick={onClick}
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex flex-col items-center justify-center w-16 h-full transition-colors group",
        isActive ? "text-indigo-700 dark:text-indigo-300" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      )}
    >
      <div className={cn(
        "flex items-center justify-center w-16 h-8 rounded-full transition-all duration-300 ease-out",
        isActive ? "bg-indigo-100 dark:bg-indigo-900/40" : "bg-transparent group-hover:bg-zinc-200/50 dark:group-hover:bg-zinc-800/50"
      )}>
        {icon}
      </div>
      <span className={cn(
        "text-[11px] mt-1 transition-all duration-300",
        isActive ? "font-semibold" : "font-medium"
      )}>{label}</span>
    </button>
  );
}

