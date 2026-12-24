import React from 'react'

const LEVEL_COLORS = {
  LOW: '#10b981',
  MODERATE: '#f59e0b',
  HIGH: '#f97316',
  VERY_HIGH: '#f43f5e',
  CRITICAL: '#ef4444',
}

export default function CircularRiskMeter({ score = 0, level = 'LOW', size = 148 }) {
  const pct = Math.max(0, Math.min(100, Math.round(score * 100)))
  const stroke = 10
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference
  const color = LEVEL_COLORS[(level || 'LOW').toUpperCase()] || '#3b82f6'

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold font-mono tracking-tight text-slate-900 dark:text-white">{pct}%</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {(level || 'LOW').replace('_', ' ')}
        </span>
      </div>
    </div>
  )
}
