import React from 'react'

const STYLES = {
  LOW: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  MODERATE: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  HIGH: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  VERY_HIGH: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  CRITICAL: 'bg-red-600/25 text-red-200 border-red-500/60 animate-pulse',
}

export default function RiskBadge({ level }) {
  const key = (level || 'LOW').toUpperCase()
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STYLES[key] || STYLES.LOW}`}>
      {key.replace('_', ' ')}
    </span>
  )
}
