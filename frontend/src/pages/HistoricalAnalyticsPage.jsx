import React, { useEffect, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

const COLORS = ['#3b82f6', '#06b6d4', '#f97316', '#ef4444', '#10b981', '#a855f7']

export default function HistoricalAnalyticsPage() {
  const [records, setRecords] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')

  useEffect(() => {
    api.get('/analytics/historical', { params: categoryFilter ? { category: categoryFilter } : {} })
      .then((r) => setRecords(r.data || []))
      .catch(() => {})
  }, [categoryFilter])

  const byCategory = Object.entries(
    records.reduce((acc, r) => {
      acc[r.disasterCategory] = (acc[r.disasterCategory] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-400" /> Historical Disaster Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">Documented historical disaster events with cited public sources (EM-DAT / IMD / NDMA)</p>
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="">All Categories</option>
          {['FLOOD', 'CYCLONE', 'LANDSLIDE', 'HEATWAVE'].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Events by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 12 }} />
                <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Category Share</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" outerRadius={90} label>
                  {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">Event</th>
              <th className="py-2 pr-4">Location</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Severity</th>
              <th className="py-2 pr-4">Date</th>
              <th className="py-2">Data Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {records.map((r) => (
              <tr key={r.id} className="text-slate-300">
                <td className="py-2.5 pr-4 font-semibold text-white">{r.eventName}</td>
                <td className="py-2.5 pr-4">{r.location?.name}, {r.location?.state}</td>
                <td className="py-2.5 pr-4">{r.disasterCategory}</td>
                <td className="py-2.5 pr-4"><RiskBadge level={r.severity} /></td>
                <td className="py-2.5 pr-4 font-mono">{r.eventDate}</td>
                <td className="py-2.5 text-slate-400">{r.dataSource}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
