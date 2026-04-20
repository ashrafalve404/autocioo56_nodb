interface SkeletonProps {
  className?: string;
}

export function InsightSkeleton({ className = '' }: SkeletonProps) {
  return (
    <div className={`bg-slate-50 dark:bg-slate-700/50 rounded-xl p-5 border border-slate-100 dark:border-slate-600 ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-6 w-20 bg-slate-200 dark:bg-slate-600 rounded-full animate-pulse" />
        <div className="h-2 w-2 bg-slate-200 dark:bg-slate-600 rounded-full animate-pulse" />
        <div className="h-4 w-16 bg-slate-200 dark:bg-slate-600 rounded animate-pulse ml-auto" />
      </div>
      <div className="mb-4">
        <div className="h-3 w-24 bg-slate-200 dark:bg-slate-600 rounded animate-pulse mb-2" />
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-600 rounded animate-pulse" />
        </div>
      </div>
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl p-4">
        <div className="h-3 w-16 bg-slate-200 dark:bg-slate-600 rounded animate-pulse mb-2" />
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-600 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg p-6 text-white">
      <div className="h-4 w-32 bg-white/10 rounded animate-pulse mb-4" />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white/10 rounded-xl p-4">
            <div className="h-8 w-12 bg-white/10 rounded animate-pulse" />
            <div className="h-3 w-16 bg-white/10 rounded animate-pulse mt-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
