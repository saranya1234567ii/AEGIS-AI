import React from 'react'

export function SkeletonCard({ className = 'h-28' }) {
  return <div className={`rounded-xl bg-slate-200/80 dark:bg-slate-800/60 animate-pulse ${className}`} />
}

export function PageLoader() {
  return (
    <div className="space-y-6 animate-pulse p-2">
      <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <SkeletonCard className="h-72" />
    </div>
  )
}
