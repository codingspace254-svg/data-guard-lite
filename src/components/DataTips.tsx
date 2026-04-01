import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useDataStore } from '../store/useDataStore';
import { useTranslation } from '../i18n/translations';
import { Card, CardContent, Button } from './ui';
import { ChevronRight, ChevronLeft, Settings, ShieldAlert, WifiOff, PlaySquare, X, Download, Image as ImageIcon, Battery, CloudOff, Database, Globe, Share2, Lock, PlayCircle, Crown, Smartphone, RefreshCw, Loader2, AlertTriangle, Zap, Video, Music, Map, MessageSquare, Mail, Chrome, AppWindow, Search } from 'lucide-react';
import { cn } from '../utils/cn';
import { generateDataTips, GeneratedTip } from '../services/geminiService';

const ICON_MAP: Record<string, React.ReactNode> = {
  ShieldAlert: <ShieldAlert className="w-6 h-6 text-indigo-500" />,
  WifiOff: <WifiOff className="w-6 h-6 text-emerald-500" />,
  Download: <Download className="w-6 h-6 text-blue-500" />,
  PlaySquare: <PlaySquare className="w-6 h-6 text-rose-500" />,
  ImageIcon: <ImageIcon className="w-6 h-6 text-amber-500" />,
  Battery: <Battery className="w-6 h-6 text-orange-500" />,
  CloudOff: <CloudOff className="w-6 h-6 text-cyan-500" />,
  Database: <Database className="w-6 h-6 text-purple-500" />,
  Globe: <Globe className="w-6 h-6 text-teal-500" />,
  Share2: <Share2 className="w-6 h-6 text-pink-500" />,
  Smartphone: <Smartphone className="w-6 h-6 text-zinc-500" />,
  Settings: <Settings className="w-6 h-6 text-zinc-500" />,
  AlertTriangle: <AlertTriangle className="w-6 h-6 text-amber-500" />,
  Zap: <Zap className="w-6 h-6 text-yellow-500" />,
  Video: <Video className="w-6 h-6 text-rose-500" />,
  Music: <Music className="w-6 h-6 text-purple-500" />,
  Map: <Map className="w-6 h-6 text-emerald-500" />,
  MessageSquare: <MessageSquare className="w-6 h-6 text-blue-500" />,
  Mail: <Mail className="w-6 h-6 text-indigo-500" />,
  Chrome: <Chrome className="w-6 h-6 text-red-500" />,
  AppWindow: <AppWindow className="w-6 h-6 text-teal-500" />,
};

function getIcon(name: string) {
  return ICON_MAP[name] || <Settings className="w-6 h-6 text-zinc-500" />;
}

function getImpactColor(impact: string) {
  switch ((impact || 'low').toLowerCase()) {
    case 'high': return 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/30';
    case 'medium': return 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30';
    case 'low': return 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30';
    default: return 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30';
  }
}

export function DataTips() {
  const { settings, updateSettings, tipsData, setTipsData, activeTipId, setActiveTipId } = useDataStore();
  const t = useTranslation(settings.language);
  const [activeCategory, setActiveCategory] = useState<'all' | 'basic' | 'network'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTip, setActiveTip] = useState<GeneratedTip | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!tipsData && !isGenerating) {
      handleGenerateTips();
    }
  }, []);

  useEffect(() => {
    if (activeTipId && tipsData) {
      const allTips = [
        ...(tipsData.basicTips || []),
        ...(tipsData.networkTips || [])
      ];
      const tip = allTips.find(t => t.id === activeTipId);
      if (tip) {
        handleTipClick(tip);
      }
      setActiveTipId(null); // Reset after opening
    }
  }, [activeTipId, tipsData]);

  const handleGenerateTips = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const newTips = await generateDataTips();
      setTipsData(newTips);
    } catch (err) {
      console.error("Failed to generate tips:", err);
      setError(t('generatingError'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTipClick = (tip: GeneratedTip) => {
    setActiveTip(tip);
  };

  const handleImplement = () => {
    if (activeTip?.intentUrl) {
      try {
        window.location.href = activeTip.intentUrl;
        // Show manual instructions as a fallback in case the intent doesn't work in the browser/webview
        setTimeout(() => {
          if (activeTip.manualInstructions) {
            setAlertMessage(t('manualInstructionsFallback', { instructions: activeTip.manualInstructions }));
          }
        }, 500);
      } catch (e) {
        setAlertMessage(activeTip.manualInstructions || t('directNavigationNotSupported'));
      }
    } else {
      setAlertMessage(activeTip?.manualInstructions || t('directNavigationNotSupported'));
    }
    setActiveTip(null);
  };

  const renderTipCard = (tip: GeneratedTip) => {
    return (
      <Card key={tip.id} className="transition-all hover:shadow-md cursor-pointer" onClick={() => handleTipClick(tip)}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl shrink-0 bg-zinc-50 dark:bg-zinc-800/50">
              {getIcon(tip.iconName)}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-zinc-900 dark:text-white text-lg">{tip.title}</h3>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-2 text-justify">
                {tip.description}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {t('saves')} {tip.savings}
                  </span>
                  <span className={cn("inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium", getImpactColor(tip.impact))}>
                    {t((tip.impact || 'low').toLowerCase() as any)} {t('impact')}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="px-2 text-indigo-600 dark:text-indigo-400"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTipClick(tip);
                  }}
                >
                  {t('implement')} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="pt-8 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">{t('optimization')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">{t('aiGeneratedSteps')}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleGenerateTips} disabled={isGenerating} className="text-zinc-500">
          <RefreshCw className={cn("w-5 h-5", isGenerating && "animate-spin")} />
        </Button>
      </header>

      {isGenerating && !tipsData ? (
        <div className="space-y-4 mt-6">
          <div className="flex flex-col items-center justify-center py-8 text-zinc-500 dark:text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-3" />
            <p className="font-medium">{t('generatingSmartTips')}</p>
            <p className="text-sm mt-1 text-center max-w-xs">{t('analyzingCommonSettings')}</p>
          </div>
          
          {/* Skeleton Loaders */}
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="overflow-hidden border-zinc-100 dark:border-zinc-800">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse w-2/3" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-zinc-100 dark:bg-zinc-800/50 rounded animate-pulse w-full" />
                      <div className="h-4 bg-zinc-100 dark:bg-zinc-800/50 rounded animate-pulse w-4/5" />
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex gap-2">
                        <div className="h-6 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-md animate-pulse" />
                        <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-md animate-pulse" />
                      </div>
                      <div className="h-8 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-md animate-pulse" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-2xl text-center">
          <p>{error}</p>
          <Button variant="primary" className="mt-4" onClick={handleGenerateTips}>{t('tryAgain')}</Button>
        </div>
      ) : tipsData ? (
        <>
          <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl mb-6 relative">
            {(['all', 'basic', 'network'] as const).map((category) => (
              <button
                key={category}
                className={cn(
                  "relative flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors z-10 flex items-center justify-center gap-2",
                  activeCategory === category 
                    ? "text-zinc-900 dark:text-white" 
                    : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
                )}
                onClick={() => setActiveCategory(category)}
              >
                {activeCategory === category && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute inset-0 bg-white dark:bg-zinc-900 rounded-lg shadow-sm"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {t(category)}
                </span>
              </button>
            ))}
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-zinc-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 border border-zinc-200 dark:border-zinc-700 rounded-xl leading-5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
              placeholder="Search tips..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-4">
            {(activeCategory === 'all' || activeCategory === 'basic') && 
              (tipsData.basicTips || []).filter(tip => 
                (tip.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                (tip.description || '').toLowerCase().includes(searchQuery.toLowerCase())
              ).map(tip => renderTipCard(tip))
            }
            {(activeCategory === 'all' || activeCategory === 'network') && 
              (tipsData.networkTips || []).filter(tip => 
                (tip.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                (tip.description || '').toLowerCase().includes(searchQuery.toLowerCase())
              ).map(tip => renderTipCard(tip))
            }
          </div>
        </>
      ) : null}

      {/* Guide Modal */}
      {activeTip && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="guide-modal-title">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setActiveTip(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white dark:bg-[#1e1e1e] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 pb-4 border-b border-zinc-100 dark:border-zinc-800/50 flex justify-between items-start shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl" aria-hidden="true">
                  {getIcon(activeTip.iconName)}
                </div>
                <div>
                  <h3 id="guide-modal-title" className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">{activeTip.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                      {t('saves')} {activeTip.savings}
                    </span>
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium", getImpactColor(activeTip.impact))}>
                      {t((activeTip.impact || 'low').toLowerCase() as any)} {t('impact')}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setActiveTip(null)}
                className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                aria-label={t('close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto flex-1">
              <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300 mb-6 leading-relaxed text-justify">
                {activeTip.description}
              </p>
              
              <div className="space-y-5 text-zinc-600 dark:text-zinc-400 leading-relaxed text-justify">
                {activeTip.guideParagraphs?.map((paragraph: string, idx: number) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {activeTip.manualInstructions && (
                <div className="mt-8 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
                  <h4 className="text-sm font-semibold text-zinc-900 dark:text-white mb-2 flex items-center">
                    <Settings className="w-4 h-4 mr-2 text-zinc-500" />
                    {t('manualInstructions')}
                  </h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {activeTip.manualInstructions}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/50 shrink-0 bg-white dark:bg-[#1e1e1e]">
              <Button 
                variant="primary" 
                className="w-full h-12 text-base"
                onClick={handleImplement}
              >
                <Settings className="w-5 h-5 mr-2" />
                {t('implementOptimization')}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Alert Modal */}
      {alertMessage && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true">
          <div 
            className="absolute inset-0 bg-zinc-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setAlertMessage(null)}
          />
          <div className="relative z-10 bg-white dark:bg-[#1e1e1e] w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <p className="text-zinc-700 dark:text-zinc-300 text-center whitespace-pre-wrap">{alertMessage}</p>
            </div>
            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800/50 bg-zinc-50 dark:bg-zinc-800/20">
              <Button 
                variant="primary" 
                className="w-full"
                onClick={() => setAlertMessage(null)}
              >
                {t('close')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Ad Loading Overlay */}
      {/* Ad Loading Overlay removed */}
    </div>
  );
}
