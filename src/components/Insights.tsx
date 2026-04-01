import React from 'react';
import { useDataStore } from '../store/useDataStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import { useTranslation } from '../i18n/translations';
import { formatDataUsage } from '../utils/formatters';
import { getAppIcon } from '../utils/appIcons';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export function Insights() {
  const { entries, appEntries, settings } = useDataStore();
  const t = useTranslation(settings.language);

  // Prepare last 7 days data
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dateStr = d.toISOString().split('T')[0];
    const entry = entries.find(e => e.date === dateStr);
    return {
      name: format(d, 'EEE'),
      fullDate: format(d, 'MMM d'),
      amount: entry ? entry.amountMB : 0,
    };
  });

  const totalLast7Days = last7Days.reduce((sum, day) => sum + day.amount, 0);
  const avgDaily = totalLast7Days / 7;

  // Prepare App Usage Data (Overall)
  const appUsageMap = new Map<string, number>();
  appEntries.forEach(entry => {
    appUsageMap.set(entry.appName, (appUsageMap.get(entry.appName) || 0) + entry.amountMB);
  });

  const appUsageData = Array.from(appUsageMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8); // Top 8 apps

  return (
    <div className="space-y-6 pb-20">
      <header className="pt-8 pb-4">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">{t('insights')}</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">{t('analyzeConsumption')}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{t('weeklyConsumption')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] w-full mt-4">
            {totalLast7Days > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={last7Days} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" strokeOpacity={settings.darkMode ? 0.1 : 1} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: settings.darkMode ? '#a1a1aa' : '#71717a' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: settings.darkMode ? '#a1a1aa' : '#71717a' }}
                    tickFormatter={(val) => formatDataUsage(val)}
                  />
                  <Tooltip 
                    cursor={{ fill: settings.darkMode ? '#27272a' : '#f4f4f5' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', backgroundColor: settings.darkMode ? '#1e1e1e' : '#ffffff', color: settings.darkMode ? '#ffffff' : '#000000' }}
                    labelStyle={{ color: settings.darkMode ? '#a1a1aa' : '#71717a', marginBottom: '4px' }}
                    formatter={(value: number) => [formatDataUsage(value), t('dataUsed')]}
                  />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                <p>{t('noDataYet') || 'No data recorded yet.'}</p>
                <p className="text-sm mt-1">Log data to see insights.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {appUsageData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('appUsageBreakdown') || 'App Usage Breakdown'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={appUsageData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {appUsageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', backgroundColor: settings.darkMode ? '#1e1e1e' : '#ffffff', color: settings.darkMode ? '#ffffff' : '#000000' }}
                    formatter={(value: number) => [formatDataUsage(value), t('dataUsed')]}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span style={{ color: settings.darkMode ? '#a1a1aa' : '#71717a' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-6 space-y-3">
              <h4 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">All Apps</h4>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                {Array.from(appUsageMap.entries())
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, value]) => (
                  <div key={name} className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 shrink-0 bg-white dark:bg-zinc-700 rounded-lg flex items-center justify-center shadow-sm">
                        {getAppIcon(name)}
                      </div>
                      <span className="font-medium text-zinc-900 dark:text-white truncate max-w-[120px] sm:max-w-[200px]">{name}</span>
                    </div>
                    <span className="text-zinc-600 dark:text-zinc-300 whitespace-nowrap ml-2">{formatDataUsage(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('usagePatterns')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] w-full mt-4">
            {totalLast7Days > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={last7Days} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" strokeOpacity={settings.darkMode ? 0.1 : 1} />
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', backgroundColor: settings.darkMode ? '#1e1e1e' : '#ffffff', color: settings.darkMode ? '#ffffff' : '#000000' }}
                    formatter={(value: number) => [formatDataUsage(value), t('dataUsed')]}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                <p>{t('noDataYet') || 'No data recorded yet.'}</p>
              </div>
            )}
          </div>
          <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-800/50 flex justify-between items-center">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('dailyAverage')}</p>
              <p className="text-xl font-bold text-zinc-900 dark:text-white mt-1">{formatDataUsage(avgDaily)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('potentialSavings')}</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">~{formatDataUsage(avgDaily * 0.2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
