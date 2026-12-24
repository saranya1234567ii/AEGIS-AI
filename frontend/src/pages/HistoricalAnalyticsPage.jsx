import React, { useEffect, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

const COLORS = ['#3b82f6', '#06b6d4', '#f97316', '#ef4444', '#10b981', '#a855f7']

export default function HistoricalAnalyticsPage() {
  const [records, setRecords] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')
  const [stateFilter, setStateFilter] = useState('')

  useEffect(() => {
    api.get('/analytics/historical', { params: categoryFilter ? { category: categoryFilter } : {} })
      .then((r) => setRecords(r.data || []))
      .catch(() => {})
  }, [categoryFilter])

  const filtered = records.filter((r) => !stateFilter || r.location?.state === stateFilter)
  const states = [...new Set(records.map((r) => r.location?.state).filter(Boolean))]

  const byCategory = Object.entries(
    filtered.reduce((acc, r) => {
      acc[r.disasterCategory] = (acc[r.disasterCategory] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-500" /> Historical Disaster Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Documented historical events with cited public sources (EM-DAT / IMD / NDMA / GSI)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="px-3 py-1.5 rounded-lg surface-panel text-xs">
            <option value="">All Regions</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-1.5 rounded-lg surface-panel text-xs">
            <option value="">All Categories</option>
            {['FLOOD', 'CYCLONE', 'LANDSLIDE', 'HEATWAVE'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <Link to="/reports" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">
            Export Reports
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="surface-panel rounded-xl p-5">
          <h2 className="text-sm font-semibold mb-4">Events by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-panel rounded-xl p-5">
          <h2 className="text-sm font-semibold mb-4">Category Share</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" outerRadius={88} label>
                  {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="surface-panel rounded-xl p-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2 pr-4">Event</th>
              <th className="py-2 pr-4">Location</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Severity</th>
              <th className="py-2 pr-4">Date</th>
              <th className="py-2">Data Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
            {filtered.map((r) => (
              <tr key={r.id}>
                <td className="py-2.5 pr-4 font-semibold">{r.eventName}</td>
                <td className="py-2.5 pr-4">{r.location?.name}, {r.location?.state}</td>
                <td className="py-2.5 pr-4">{r.disasterCategory}</td>
                <td className="py-2.5 pr-4"><RiskBadge level={r.severity} /></td>
                <td className="py-2.5 pr-4 font-mono">{r.eventDate}</td>
                <td className="py-2.5 text-slate-500">{r.dataSource}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
