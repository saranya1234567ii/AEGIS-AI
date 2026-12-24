import React from 'react'

const STYLES = {
  LOW: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  MODERATE: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30',
    dot: 'bg-amber-500',
  },
  HIGH: {
    pill: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30',
    dot: 'bg-orange-500',
  },
  VERY_HIGH: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
    dot: 'bg-rose-500',
  },
  CRITICAL: {
    pill: 'bg-red-50 text-red-700 border-red-300 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/50',
    dot: 'bg-red-500 animate-pulse',
  },
}

export default function RiskBadge({ level }) {
  const key = (level || 'LOW').toUpperCase()
  const style = STYLES[key] || STYLES.LOW
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold tracking-wide border ${style.pill}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {key.replace('_', ' ')}
    </span>
  )
}
