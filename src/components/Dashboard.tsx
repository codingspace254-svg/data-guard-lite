import React, { useState, useMemo, useEffect } from 'react';
import { useDataStore } from '../store/useDataStore';
import { Card, CardContent, Button } from './ui';
import { motion } from 'motion/react';
import { Activity, AlertTriangle, Settings, Smartphone, TrendingUp, TrendingDown, Lightbulb, Plus, ShieldAlert, Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { useTranslation } from '../i18n/translations';
import { getAppIcon } from '../utils/appIcons';

import { formatDataUsage } from '../utils/formatters';

export function Dashboard({ onNavigate }: { onNavigate?: (tab: 'dashboard' | 'insights' | 'tips' | 'settings') => void }) {
  const { entries, appEntries, settings, updateSettings, addEntry, addAppEntry, setAppEntries, tipsData, setActiveTipId } = useDataStore();
  const t = useTranslation(settings.language);
  const [showSetup, setShowSetup] = useState(false);
  const initialLimitUnit = settings.dailyLimitMB >= 1024 && settings.dailyLimitMB % 1024 === 0 ? 'GB' : 'MB';
  const initialLimitValue = initialLimitUnit === 'GB' ? (settings.dailyLimitMB / 1024).toString() : settings.dailyLimitMB.toString();
  const [newLimit, setNewLimit] = useState(initialLimitValue);
  const [limitUnit, setLimitUnit] = useState<'MB' | 'GB'>(initialLimitUnit);
  const [setupError, setSetupError] = useState('');
  
  // Manual log states
  const [showLogModal, setShowLogModal] = useState(false);
  const [logAmount, setLogAmount] = useState('');
  const [logUnit, setLogUnit] = useState<'MB' | 'GB'>('MB');
  const [logAppName, setLogAppName] = useState('');
  const [logError, setLogError] = useState('');
  
  const today = new Date().toISOString().split('T')[0];
  const todayEntry = entries.find(e => e.date === today);
  const todayUsage = todayEntry ? todayEntry.amountMB : 0;
  
  const todayAppEntries = appEntries.filter(e => e.date === today);
  const sortedAppEntries = [...todayAppEntries].sort((a, b) => b.amountMB - a.amountMB);
  const highestApp = sortedAppEntries[0];

  const percentageUsed = Math.min(100, Math.round((todayUsage / settings.dailyLimitMB) * 100));
  const remainingData = Math.max(0, settings.dailyLimitMB - todayUsage);

  // Weekly Summary
  const { weeklyUsage, last7DaysData, maxDailyUsage } = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i)); // Chronological order: 6 days ago to today
      return d.toISOString().split('T')[0];
    });
    
    let total = 0;
    const data = last7Days.map(date => {
      const entry = entries.find(e => e.date === date);
      const amount = entry ? entry.amountMB : 0;
      total += amount;
      
      const dateObj = new Date(date);
      const label = dateObj.toLocaleDateString(settings.language === 'sw' ? 'sw-KE' : 'en-US', { weekday: 'short' });
      
      return { date, amount, label };
    });
    
    const max = Math.max(...data.map(d => d.amount), 1); // Avoid division by zero
    
    return { weeklyUsage: total, last7DaysData: data, maxDailyUsage: max };
  }, [entries, settings.language]);

  const avgDaily = Math.round(weeklyUsage / 7);
  const trend = todayUsage > avgDaily ? 'up' : 'down';

  // Smart Auto-Suggestions Engine
  const smartSuggestions = useMemo(() => {
    const suggestions: { id: string; message: string; tipId?: string; type: 'critical' | 'warning' | 'info' | 'success' }[] = [];
    
    const allTips = tipsData ? [
      ...(tipsData.basicTips || []),
      ...(tipsData.networkTips || [])
    ] : [];

    const findTip = (keywords: string[]) => {
      return allTips.find(t => keywords.some(k => (t.title || '').toLowerCase().includes(k) || (t.description || '').toLowerCase().includes(k))) || allTips[0];
    };

    // 2. Near Limit Warning
    if (percentageUsed >= 90) {
      const tip = findTip(['background', 'streaming', 'limit', 'restrict']);
      suggestions.push({
        id: 'near-limit',
        message: t('nearLimitMsg'),
        tipId: tip?.id,
        type: 'critical'
      });
    } 
    // 1. High Usage Warning
    else if (percentageUsed >= 70) {
      const tip = findTip(['data saver', 'reduce', 'save']);
      suggestions.push({
        id: 'high-usage',
        message: t('highUsageMsg'),
        tipId: tip?.id,
        type: 'warning'
      });
    }

    // 3. App-Based Suggestions
    if (highestApp && highestApp.amountMB > settings.dailyLimitMB * 0.3) {
      const tip = findTip(['video', 'quality', 'app', 'limit']);
      suggestions.push({
        id: 'app-heavy',
        message: t('appHeavyMsg', { app: highestApp.appName }),
        tipId: tip?.id,
        type: 'warning'
      });
    }

    // 4. Idle Optimization Suggestions
    if (percentageUsed < 30 && todayUsage > 0) {
      const tip = findTip(['wi-fi', 'update', 'auto']);
      suggestions.push({
        id: 'idle-opt',
        message: t('idleOptMsg'),
        tipId: tip?.id,
        type: 'info'
      });
    }

    // 5. Trend Warning
    if (trend === 'up' && percentageUsed >= 50 && percentageUsed < 70) {
      const tip = findTip(['monitor', 'track', 'background']);
      suggestions.push({
        id: 'trend-up',
        message: t('trendUpMsg'),
        tipId: tip?.id,
        type: 'info'
      });
    }

    return suggestions.slice(0, 2);
  }, [percentageUsed, highestApp, todayUsage, settings.dailyLimitMB, tipsData, t, trend]);

  // Alerts
  const activeAlerts = settings.alertThresholds
    .filter(threshold => percentageUsed >= threshold)
    .sort((a, b) => b - a);
  const highestAlert = activeAlerts[0];

  const handleSaveLimit = () => {
    let limit = parseFloat(newLimit);
    if (isNaN(limit) || limit <= 0) {
      setSetupError(t('invalidDailyLimit'));
      return;
    }
    if (limitUnit === 'GB') {
      limit = limit * 1024;
    }
    updateSettings({ dailyLimitMB: limit });
    setSetupError('');
    setShowSetup(false);
  };

  const handleLogUsage = () => {
    let amount = parseFloat(logAmount);
    if (isNaN(amount) || amount <= 0) {
      setLogError(t('invalidUsageAmount') || 'Please enter a valid amount.');
      return;
    }
    
    if (logUnit === 'GB') {
      amount = amount * 1024;
    }
    
    if (logAppName.trim()) {
      addAppEntry(logAppName.trim(), amount);
    } else {
      addEntry(amount);
    }
    
    setLogAmount('');
    setLogAppName('');
    setLogError('');
    setShowLogModal(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="pt-8 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">{t('dataMonitor')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">{t('dailyUsage')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowSetup(true)} className="text-zinc-500" aria-label="Settings">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Alerts */}
      {highestAlert && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-red-800 dark:text-red-300">{t('dataAlertReached', { alert: highestAlert.toString() })}</h4>
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t('youHaveUsed')} {percentageUsed}% {t('ofYourDailyLimit')}</p>
            {onNavigate && (
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-3 bg-red-50 dark:bg-red-900/50 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 w-full"
                onClick={() => onNavigate('tips')}
              >
                {t('viewTip')}
              </Button>
            )}
          </div>
        </motion.div>
      )}

      {/* Main Usage Card */}
      <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-medium text-indigo-100">{t('dailyUsage')}</h2>
            <Activity className="w-5 h-5 text-indigo-200" />
          </div>
          
          <div className="flex items-end gap-2 mb-2">
            <span className="text-5xl font-bold tracking-tight">{formatDataUsage(todayUsage)}</span>
            <span className="text-xl font-medium text-indigo-200 mb-1">/ {formatDataUsage(settings.dailyLimitMB)}</span>
          </div>
          
          <div className="w-full bg-black/20 rounded-full h-3 mb-2 overflow-hidden">
            <motion.div 
              className={cn("h-full rounded-full", percentageUsed > 90 ? "bg-red-400" : percentageUsed > 75 ? "bg-amber-400" : "bg-emerald-400")}
              initial={{ width: 0 }}
              animate={{ width: `${percentageUsed}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
          
          <div className="flex justify-between text-sm text-indigo-100">
            <span>{percentageUsed}% {t('used')}</span>
            <span>{formatDataUsage(remainingData)} {t('remaining')}</span>
          </div>
          
          <div className="mt-6">
            <Button 
              variant="outline" 
              className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => setShowLogModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" /> {t('addUsage') || 'Log Usage'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Smart Suggestions */}
      {smartSuggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{t('smartSuggestions')}</h3>
          <div className="grid gap-3">
            {smartSuggestions.map((suggestion, index) => (
              <motion.div 
                key={suggestion.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className={cn(
                  "p-4 rounded-xl flex flex-col gap-3 border",
                  suggestion.type === 'critical' ? "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800/30" :
                  suggestion.type === 'warning' ? "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800/30" :
                  "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800/30"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-2 rounded-lg shrink-0",
                    suggestion.type === 'critical' ? "bg-red-100 dark:bg-red-900/40" :
                    suggestion.type === 'warning' ? "bg-amber-100 dark:bg-amber-900/40" :
                    "bg-indigo-100 dark:bg-indigo-900/40"
                  )}>
                    <Lightbulb className={cn(
                      "w-4 h-4",
                      suggestion.type === 'critical' ? "text-red-600 dark:text-red-400" :
                      suggestion.type === 'warning' ? "text-amber-600 dark:text-amber-400" :
                      "text-indigo-600 dark:text-indigo-400"
                    )} />
                  </div>
                  <p className={cn(
                    "text-sm leading-relaxed flex-1",
                    suggestion.type === 'critical' ? "text-red-800 dark:text-red-300" :
                    suggestion.type === 'warning' ? "text-amber-800 dark:text-amber-300" :
                    "text-indigo-800 dark:text-indigo-300"
                  )}>
                    {suggestion.message}
                  </p>
                </div>
                {onNavigate && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className={cn(
                      "w-full mt-1",
                      suggestion.type === 'critical' ? "bg-red-100/50 border-red-200 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/50" :
                      suggestion.type === 'warning' ? "bg-amber-100/50 border-amber-200 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-900/50" :
                      "bg-indigo-100/50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                    )}
                    onClick={() => {
                      if (suggestion.tipId) {
                        setActiveTipId(suggestion.tipId);
                      }
                      onNavigate('tips');
                    }}
                  >
                    {t('viewTip')}
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* App Usage Logger */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{t('appUsage')}</h3>
          {sortedAppEntries.length > 3 && onNavigate && (
            <button 
              onClick={() => onNavigate('insights')}
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              View All
            </button>
          )}
        </div>
        {sortedAppEntries.length > 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden max-h-64 overflow-y-auto">
            {sortedAppEntries.map((app, idx) => (
              <div key={app.id} className={cn("p-4 flex items-center justify-between", idx !== sortedAppEntries.length - 1 && "border-b border-zinc-100 dark:border-zinc-800")}>
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 shrink-0 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
                    {getAppIcon(app.appName)}
                  </div>
                  <span className="font-medium text-zinc-900 dark:text-white truncate">{app.appName}</span>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <div className="font-semibold text-zinc-900 dark:text-white">{formatDataUsage(app.amountMB)}</div>
                  <div className="text-xs text-zinc-500">{todayUsage > 0 ? Math.round((app.amountMB / todayUsage) * 100) : 0}% {t('ofTotal')}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800 border-dashed">
            <Smartphone className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <p className="text-sm text-zinc-500">{t('noAppUsage')}</p>
          </div>
        )}
      </div>

      {/* Weekly Summary */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{t('weeklySummary')}</h3>
        <Card className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">{t('total7Days')}</div>
                <div className="text-2xl font-bold text-zinc-900 dark:text-white">{formatDataUsage(weeklyUsage)}</div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">{t('avgDaily')}</div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white">{formatDataUsage(avgDaily)}</div>
                  {trend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-red-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
              </div>
            </div>
            
            {/* Bar Chart */}
            <div className="h-32 flex items-end justify-between gap-2 mt-4">
              {last7DaysData.map((day, i) => {
                const heightPercentage = Math.max(2, (day.amount / maxDailyUsage) * 100);
                const isToday = i === 6;
                return (
                  <div key={i} className="flex flex-col items-center flex-1 gap-2 h-full justify-end">
                    <div className="w-full relative group h-full flex items-end justify-center">
                      <div className="absolute inset-0 bg-zinc-100 dark:bg-zinc-800/50 rounded-t-md" />
                      <motion.div 
                        className={cn(
                          "w-full rounded-t-md relative z-10",
                          isToday ? "bg-indigo-500" : "bg-zinc-400 dark:bg-zinc-600"
                        )}
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPercentage}%` }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                      />
                    </div>
                    <span className={cn(
                      "text-[10px] font-medium",
                      isToday ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-500"
                    )}>
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Setup Modal */}
      {showSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Daily Limit</h3>
            <p className="text-sm text-zinc-500 mb-4">{t('setDailyLimitDesc')}</p>
            {setupError && <p className="text-sm text-red-500 mb-3">{setupError}</p>}
            <div className="flex gap-2 mb-2">
              <input 
                type="number" 
                value={newLimit} 
                onChange={(e) => { setNewLimit(e.target.value); setSetupError(''); }}
                className="flex-[2] min-w-0 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder={t('eg500')}
              />
              <select
                value={limitUnit}
                onChange={(e) => setLimitUnit(e.target.value as 'MB' | 'GB')}
                className="flex-1 min-w-[80px] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              >
                <option value="MB">MB</option>
                <option value="GB">GB</option>
              </select>
            </div>
            {newLimit && !isNaN(parseFloat(newLimit)) && (
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mb-6 font-medium">
                Equivalent to: {formatDataUsage(limitUnit === 'GB' ? parseFloat(newLimit) * 1024 : parseFloat(newLimit))}
              </p>
            )}
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => { setShowSetup(false); setSetupError(''); }}>{t('cancel')}</Button>
              <Button variant="primary" className="flex-1" onClick={handleSaveLimit}>{t('save')}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Log Usage Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{t('addUsage') || 'Log Data Usage'}</h3>
            <p className="text-sm text-zinc-500 mb-4">{t('manuallyAddData') || 'Manually log your data usage.'}</p>
            {logError && <p className="text-sm text-red-500 mb-3">{logError}</p>}
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Amount</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={logAmount} 
                    onChange={(e) => { setLogAmount(e.target.value); setLogError(''); }}
                    className="flex-[2] min-w-0 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    placeholder="e.g. 150"
                  />
                  <select
                    value={logUnit}
                    onChange={(e) => setLogUnit(e.target.value as 'MB' | 'GB')}
                    className="flex-1 min-w-[80px] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="MB">MB</option>
                    <option value="GB">GB</option>
                  </select>
                </div>
                {logAmount && !isNaN(parseFloat(logAmount)) && (
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-medium">
                    Equivalent to: {formatDataUsage(logUnit === 'GB' ? parseFloat(logAmount) * 1024 : parseFloat(logAmount))}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">App Name (Optional)</label>
                <input 
                  type="text" 
                  value={logAppName} 
                  onChange={(e) => setLogAppName(e.target.value)}
                  className="w-full p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. YouTube"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => { setShowLogModal(false); setLogError(''); }}>{t('cancel')}</Button>
              <Button variant="primary" className="flex-1" onClick={handleLogUsage}>{t('save')}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
