'use client';

import { useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useWebSocket, useDarkMode } from '@/hooks';
import { config } from '@/lib/config';
import { Insight } from '@/lib/types';
import { getMoodColor, getPhaseColor, formatTime, calculateStats, cn } from '@/lib/utils';

const InsightCard = memo(function InsightCard({ insight }: { insight: Insight }) {
  return (
    <article 
      className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-5 border border-slate-100 dark:border-slate-600 hover:border-blue-200 dark:hover:border-blue-500 hover:shadow-md transition-all duration-200"
      aria-label={`Insight from ${formatTime(insight.timestamp)}`}
    >
      <header className="flex items-center gap-3 mb-4">
        <span className={cn('px-3 py-1 text-xs font-medium rounded-full', getPhaseColor(insight.phase))}>
          {insight.phase}
        </span>
        <span className={cn('w-2 h-2 rounded-full', getMoodColor(insight.mood))} aria-hidden="true" />
        <time className="text-xs text-slate-400 dark:text-slate-500 ml-auto" dateTime={insight.timestamp.toISOString()}>
          {formatTime(insight.timestamp)}
        </time>
      </header>
      
      <section className="mb-4">
        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-2 uppercase tracking-wide">Customer said</p>
        <blockquote className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          &ldquo;{insight.raw_text}&rdquo;
        </blockquote>
      </section>

      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl p-4 border border-blue-100 dark:border-blue-700">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wide">AI Advice</p>
        </div>
        <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">{insight.advice}</p>
      </section>

      {Object.keys(insight.entities || {}).length > 0 && (
        <footer className="mt-4 flex flex-wrap gap-2" aria-label="Extracted entities">
          {Object.entries(insight.entities).map(([key, value]) => (
            <span 
              key={key} 
              className="px-3 py-1 text-xs bg-white dark:bg-slate-600 border border-slate-200 dark:border-slate-500 text-slate-600 dark:text-slate-300 rounded-lg font-medium"
            >
              {key}: <span className="text-slate-800 dark:text-white">{String(value)}</span>
            </span>
          ))}
        </footer>
      )}
    </article>
  );
});

InsightCard.displayName = 'InsightCard';

export default function Dashboard() {
  const router = useRouter();
  const { logout, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { insights, connectionState, clearInsights } = useWebSocket();
  const { isDark, toggle } = useDarkMode();
  const scrollRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => calculateStats(insights), [insights]);

  const handleClearInsights = useCallback(() => {
    clearInsights();
  }, [clearInsights]);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [insights]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{config.app.name}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{config.app.description}</p>
            </div>
          </div>

          <nav className="flex items-center gap-4" aria-label="Main navigation">
            <div className="flex items-center gap-2">
              <span className={cn('w-2 h-2 rounded-full', 
                connectionState.status === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
              )} aria-hidden="true" />
              <span className="text-sm text-slate-600 dark:text-slate-300">
                {connectionState.status === 'connected' ? 'Live' : 
                 connectionState.status === 'connecting' ? 'Connecting...' : 'Disconnected'}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-600" aria-hidden="true" />
            
            <button
              onClick={toggle}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            <button
              onClick={logout}
              className="text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Sign Out
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-sm font-semibold text-slate-800 dark:text-white">Live Transcript Insights</h2>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" aria-hidden="true" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">Real-time</span>
                  </div>
                </div>
                {insights.length > 0 && (
                  <button
                    onClick={handleClearInsights}
                    className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
              
              <div 
                ref={scrollRef}
                className="h-[600px] overflow-y-auto p-6 space-y-4"
                role="log" 
                aria-label="Live insights feed"
                aria-live="polite"
              >
                {insights.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-slate-300 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Waiting for incoming calls...</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Connect to the AI Agent to see real-time insights</p>
                  </div>
                ) : (
                  insights.map((insight, index) => (
                    <InsightCard key={`${insight.timestamp.getTime()}-${index}`} insight={insight} />
                  ))
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6" aria-label="Sidebar">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-4">System Status</h3>
              <div className="space-y-4" role="status" aria-live="polite">
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-3 h-3 rounded-full', 
                      connectionState.status === 'connected' ? 'bg-emerald-500' : 'bg-red-500'
                    )} aria-hidden="true" />
                    <span className="text-sm text-slate-600 dark:text-slate-300">AI Agent</span>
                  </div>
                  <span className={cn('text-xs font-medium px-2 py-1 rounded-full',
                    connectionState.status === 'connected' 
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  )}>
                    {connectionState.status === 'connected' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm text-slate-600 dark:text-slate-300">Reconnect Attempts</span>
                  <span className="text-sm text-slate-900 dark:text-white font-mono bg-white dark:bg-slate-600 px-2 py-1 rounded border border-slate-200 dark:border-slate-500">
                    {connectionState.reconnectAttempts}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg p-6 text-white" role="region" aria-label="Session statistics">
              <h3 className="text-sm font-medium mb-4 opacity-90">Session Statistics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-3xl font-bold">{stats.totalInsights}</p>
                  <p className="text-xs text-white/70 mt-1">Total Insights</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-3xl font-bold">{stats.closingPhase}</p>
                  <p className="text-xs text-white/70 mt-1">Closing Phase</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-3xl font-bold">{stats.objectionPhase}</p>
                  <p className="text-xs text-white/70 mt-1">Objections</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-3xl font-bold">{stats.discoveryPhase}</p>
                  <p className="text-xs text-white/70 mt-1">Discovery</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
