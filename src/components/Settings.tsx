import React, { useState } from 'react';
import { useDataStore } from '../store/useDataStore';
import { Card, CardContent, CardHeader, CardTitle, Button } from './ui';
import { Moon, Sun, Trash2, Globe, Mail, MessageSquare, Share2, Star, FileText, HelpCircle, Bell } from 'lucide-react';
import { useTranslation } from '../i18n/translations';
import { formatDataUsage } from '../utils/formatters';

export function Settings({ onOpenLegal }: { onOpenLegal?: (page: 'privacy' | 'terms' | 'help' | 'support') => void }) {
  const { settings, updateSettings, resetData } = useDataStore();
  const t = useTranslation(settings.language);
  const initialUnit = settings.monthlyLimitMB >= 1024 && settings.monthlyLimitMB % 1024 === 0 ? 'GB' : 'MB';
  const initialValue = initialUnit === 'GB' ? (settings.monthlyLimitMB / 1024).toString() : settings.monthlyLimitMB.toString();
  const [limitInput, setLimitInput] = useState(initialValue);
  const [limitUnit, setLimitUnit] = useState<'MB' | 'GB'>(initialUnit);
  const [thresholdsInput, setThresholdsInput] = useState(settings.alertThresholds.join(', '));
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ message: string; onConfirm: () => void } | null>(null);

  const handleShare = async () => {
    const shareData = {
      title: 'DataGuard Lite',
      text: t('shareMessage'),
      url: 'https://dataguardlite.com', // Placeholder URL
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        setAlertMessage(t('shareFallback'));
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  const handleSaveLimit = () => {
    let val = parseFloat(limitInput);
    if (!isNaN(val) && val > 0) {
      if (limitUnit === 'GB') {
        val = val * 1024;
      }
      updateSettings({ monthlyLimitMB: val });
      setAlertMessage(t('savedSuccessfully'));
    }
  };

  const handleSaveThresholds = () => {
    const parsed = thresholdsInput.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n > 0 && n <= 100);
    if (parsed.length > 0) {
      updateSettings({ alertThresholds: parsed });
      setAlertMessage(t('savedSuccessfully') || 'Saved successfully');
    } else {
      setAlertMessage('Please enter valid percentages (e.g. 50, 75, 90)');
    }
  };

  const handleReset = () => {
    setConfirmAction({
      message: t('resetConfirm'),
      onConfirm: () => {
        resetData();
        setAlertMessage(t('success'));
      }
    });
  };

  const handleRateUs = () => {
    // Generic intent for Android to open the app store
    window.open('market://details?id=com.dataguardlite', '_blank');
  };

  const openLegalDocument = (page: 'privacy' | 'terms' | 'help' | 'support') => {
    if (onOpenLegal) {
      onOpenLegal(page);
    } else {
      window.location.href = `?page=${page === 'privacy' ? 'privacy-policy' : page === 'terms' ? 'terms-of-service' : page}`;
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="relative pt-12 pb-8 px-4 -mx-4 mb-6 bg-indigo-600 dark:bg-indigo-900 overflow-hidden rounded-b-3xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-400 via-indigo-600 to-indigo-800 dark:from-indigo-700 dark:via-indigo-900 dark:to-[#121212] opacity-80" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white tracking-tight">{t('settings')}</h1>
          <p className="text-zinc-300 mt-1">{t('preferences')}</p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{t('language')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5 text-zinc-500" />
              </div>
              <div>
                <h4 className="font-medium text-zinc-900 dark:text-white">{t('language')}</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t('selectLanguage')}</p>
              </div>
            </div>
            <select
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value as 'en' | 'sw' })}
              className="h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="en">{t('english')}</option>
              <option value="sw">{t('swahili')}</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('dataLimits')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Monthly Limit
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex flex-1 gap-2">
                <input
                  type="number"
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  className="flex-1 h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  min="0.1"
                  step="0.1"
                />
                <select
                  value={limitUnit}
                  onChange={(e) => setLimitUnit(e.target.value as 'MB' | 'GB')}
                  className="w-24 h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="MB">MB</option>
                  <option value="GB">GB</option>
                </select>
              </div>
              <Button onClick={handleSaveLimit} className="w-full sm:w-auto shrink-0">{t('save')}</Button>
            </div>
            {limitInput && !isNaN(parseFloat(limitInput)) && (
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-medium">
                Equivalent to: {formatDataUsage(limitUnit === 'GB' ? parseFloat(limitInput) * 1024 : parseFloat(limitInput))}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4 text-zinc-500" />
              Alert Thresholds (%)
            </label>
            <p className="text-xs text-zinc-500 mb-3">Get notified when daily usage crosses these percentages.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={thresholdsInput}
                onChange={(e) => setThresholdsInput(e.target.value)}
                className="flex-1 h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. 50, 75, 90"
              />
              <Button onClick={handleSaveThresholds} className="w-full sm:w-auto shrink-0">{t('save')}</Button>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-medium text-zinc-900 dark:text-white">{t('resetAllData')}</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t('resetWarning')}</p>
              </div>
              <Button variant="danger" size="sm" onClick={handleReset} className="w-full sm:w-auto shrink-0">
                <Trash2 className="w-4 h-4 mr-2" />
                {t('resetAllData')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('appearance')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 shrink-0 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
                {settings.darkMode ? <Moon className="w-5 h-5 text-zinc-500" /> : <Sun className="w-5 h-5 text-zinc-500" />}
              </div>
              <div>
                <h4 className="font-medium text-zinc-900 dark:text-white">{t('darkMode')}</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t('toggleDarkTheme')}</p>
              </div>
            </div>
            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className={`relative shrink-0 inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                settings.darkMode ? 'bg-indigo-600' : 'bg-zinc-200 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  settings.darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('supportAndFeedback')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-zinc-400 mt-0.5" />
            <div>
              <h4 className="font-medium text-zinc-900 dark:text-white">{t('sendFeedback')}</h4>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                {t('feedbackDesc')}
              </p>
            </div>
          </div>
          
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <Button variant="outline" className="w-full" onClick={() => openLegalDocument('support')}>
              <MessageSquare className="w-4 h-4 mr-2" />
              {t('sendFeedbackBtn')}
            </Button>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <Share2 className="w-5 h-5 text-zinc-400 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-zinc-900 dark:text-white">{t('shareApp')}</h4>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-3">
                {t('shareAppDesc')}
              </p>
              <Button variant="outline" className="w-full" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                {t('shareAppBtn')}
              </Button>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <Star className="w-5 h-5 text-zinc-400 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-zinc-900 dark:text-white">{t('rateUs')}</h4>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-3">
                {t('rateUsDesc')}
              </p>
              <Button variant="outline" className="w-full" onClick={handleRateUs}>
                <Star className="w-4 h-4 mr-2" />
                {t('rateUsBtn')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('legal') || 'About & Legal'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3">
            <Button variant="outline" className="w-full justify-start" onClick={() => openLegalDocument('privacy')}>
              <FileText className="w-4 h-4 mr-3 text-zinc-500" />
              {t('privacyPolicy')}
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => openLegalDocument('terms')}>
              <FileText className="w-4 h-4 mr-3 text-zinc-500" />
              {t('termsOfService')}
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => openLegalDocument('help')}>
              <HelpCircle className="w-4 h-4 mr-3 text-zinc-500" />
              Help & FAQ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Alert Modal */}
      {alertMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true">
          <div 
            className="absolute inset-0 bg-zinc-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setAlertMessage(null)}
          />
          <div className="relative bg-white dark:bg-[#1e1e1e] w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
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

      {/* Confirm Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true">
          <div 
            className="absolute inset-0 bg-zinc-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setConfirmAction(null)}
          />
          <div className="relative bg-white dark:bg-[#1e1e1e] w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <p className="text-zinc-700 dark:text-zinc-300 text-center whitespace-pre-wrap">{confirmAction.message}</p>
            </div>
            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800/50 bg-zinc-50 dark:bg-zinc-800/20 flex gap-3">
              <Button 
                variant="ghost" 
                className="flex-1"
                onClick={() => setConfirmAction(null)}
              >
                {t('cancel')}
              </Button>
              <Button 
                variant="danger" 
                className="flex-1"
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
              >
                {t('resetAllData')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
