import { SessionStats, Insight } from './types';

export function getMoodColor(mood: string): string {
  const m = mood.toLowerCase();
  if (m.includes('interested') || m.includes('positive')) return 'bg-emerald-500';
  if (m.includes('frustrated') || m.includes('negative')) return 'bg-red-500';
  return 'bg-blue-500';
}

export function getPhaseColor(phase: string): string {
  const p = phase.toLowerCase();
  if (p === 'closing') return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400';
  if (p === 'objection') return 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400';
  if (p === 'discovery') return 'text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400';
  return 'text-slate-600 bg-slate-50 dark:bg-slate-700 dark:text-slate-300';
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function calculateStats(insights: Insight[]): SessionStats {
  return {
    totalInsights: insights.length,
    closingPhase: insights.filter(i => i.phase === 'Closing').length,
    objectionPhase: insights.filter(i => i.phase === 'Objection').length,
    discoveryPhase: insights.filter(i => i.phase === 'Discovery').length,
  };
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
