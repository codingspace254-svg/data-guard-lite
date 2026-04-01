/// <reference types="vite/client" />
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { AlertCircle, Loader2, ArrowLeft, RefreshCw } from 'lucide-react';

import { useTranslation } from '../i18n/translations';
import { useDataStore } from '../store/useDataStore';

export function LegalPage({ type, onBack }: { type: 'privacy' | 'terms', onBack?: () => void }) {
  const { settings } = useDataStore();
  const t = useTranslation(settings.language);
  const [content, setContent] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  
  // Swipe to refresh state
  const [pullDistance, setPullDistance] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<number>(0);
  const pullDistanceRef = useRef<number>(0);

  const fetchContent = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(false);
    try {
      const baseUrl = import.meta.env.BASE_URL || '/';
      const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
      const url = type === 'privacy' ? `${cleanBaseUrl}/privacy-policy.html` : `${cleanBaseUrl}/terms.html`;
      // Add timestamp to prevent caching during refresh
      const fetchUrl = isRefresh ? `${url}?t=${new Date().getTime()}` : url;
      const response = await fetch(fetchUrl);
      if (response.ok || response.status === 0) {
        const html = await response.text();
        // Extract body content to avoid rendering full HTML document inside React
        const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
        if (bodyMatch && bodyMatch[1]) {
          // Remove any existing back links from the static HTML
          const cleanContent = bodyMatch[1].replace(/<a[^>]*class="back-link"[^>]*>.*?<\/a>/ig, '');
          setContent(cleanContent);
        } else {
          const cleanContent = html.replace(/<a[^>]*class="back-link"[^>]*>.*?<\/a>/ig, '');
          setContent(cleanContent);
        }
      } else {
        setError(true);
      }
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setPullDistance(0);
      pullDistanceRef.current = 0;
    }
  }, [type]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (window.scrollY === 0) {
        touchStartRef.current = e.targetTouches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartRef.current === 0) return;
      
      const currentY = e.targetTouches[0].clientY;
      const diff = currentY - touchStartRef.current;
      
      if (diff > 0 && window.scrollY === 0) {
        const distance = Math.min(diff * 0.4, 100);
        pullDistanceRef.current = distance;
        setPullDistance(distance);
        
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    };

    const handleTouchEnd = () => {
      if (touchStartRef.current === 0) return;
      
      if (pullDistanceRef.current > 60 && !refreshing && !loading) {
        setPullDistance(60);
        pullDistanceRef.current = 60;
        fetchContent(true);
      } else {
        setPullDistance(0);
        pullDistanceRef.current = 0;
      }
      
      touchStartRef.current = 0;
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [fetchContent, refreshing, loading]);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.href = '/';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121212] flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-zinc-500 dark:text-zinc-400">Loading document...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121212] flex items-center justify-center p-6">
        <div className="bg-white dark:bg-[#1e1e1e] p-8 rounded-2xl shadow-sm max-w-md w-full text-center border border-zinc-200 dark:border-zinc-800">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">Document Unavailable</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
            We couldn't load the requested legal document. This might be due to a network issue or the document is currently unavailable.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-white dark:bg-[#121212] text-zinc-900 dark:text-zinc-100 relative pb-10"
    >
      {/* Pull to refresh indicator */}
      <div 
        className="absolute top-0 left-0 right-0 flex justify-center items-center overflow-hidden transition-all duration-200 ease-out z-50"
        style={{ height: `${refreshing ? 60 : pullDistance}px`, opacity: refreshing ? 1 : pullDistance / 100 }}
      >
        <div className={`bg-white dark:bg-zinc-800 rounded-full p-2 shadow-md ${refreshing ? 'animate-spin' : ''}`}>
          <RefreshCw className="w-5 h-5 text-indigo-500" style={{ transform: `rotate(${refreshing ? 0 : pullDistance * 3}deg)` }} />
        </div>
      </div>

      {/* Header with Background Image */}
      <div className="relative h-48 w-full bg-indigo-600 dark:bg-indigo-900 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-400 via-indigo-600 to-indigo-800 dark:from-indigo-700 dark:via-indigo-900 dark:to-[#121212] opacity-80" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent" />
        
        <div className="absolute top-0 left-0 right-0 z-10 px-4 py-3 flex items-center">
          <button 
            onClick={handleBack}
            className="p-2 -ml-2 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-sm transition-colors flex items-center text-white"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span className="font-medium">{t('back') || 'Back'}</span>
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
          <h1 className="text-3xl font-bold text-white tracking-tight mb-1 capitalize">
            {type === 'privacy' ? t('privacyPolicy') : t('termsOfService')}
          </h1>
        </div>
      </div>

      <div 
        className="max-w-3xl mx-auto bg-white dark:bg-[#121212] rounded-t-3xl -mt-6 relative z-20 p-6 sm:p-10 shadow-sm border-t border-zinc-100 dark:border-zinc-800"
        style={{ transform: `translateY(${refreshing ? 60 : pullDistance}px)`, transition: pullDistance === 0 ? 'transform 0.3s ease-out' : 'none' }}
      >
        <div 
          className="prose prose-zinc dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  );
}
