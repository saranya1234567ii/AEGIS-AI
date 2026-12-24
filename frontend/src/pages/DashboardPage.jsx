import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, AlertOctagon, BrainCircuit, MapPin, ShieldAlert, Siren } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/analytics/summary'),
      api.get('/alerts/active'),
      api.get('/predictions?size=6').catch(() => ({ data: { content: [] } })),
    ])
      .then(([sumRes, alertRes, predRes]) => {
        setSummary(sumRes.data)
        setAlerts(alertRes.data || [])
        setPredictions(predRes.data?.content || [])
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load dashboard telemetry'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-800/60" />
        ))}
      </div>
    )
  }

  if (error) {
    return <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 text-sm text-red-200">{error}</div>
  }

  const chartData = Object.entries(summary?.historicalCategoryDistribution || {}).map(([name, count]) => ({
    name,
    count,
  }))

  const stats = [
    { label: 'Monitored Locations', value: summary?.totalMonitoredLocations ?? 0, icon: MapPin, color: 'text-cyan-400' },
    { label: 'Active Alerts', value: summary?.activeAlerts ?? 0, icon: Siren, color: 'text-orange-400' },
    { label: 'Open Incidents', value: summary?.openIncidents ?? 0, icon: ShieldAlert, color: 'text-red-400' },
    { label: 'AI Predictions Logged', value: summary?.totalPredictions ?? 0, icon: BrainCircuit, color: 'text-blue-400' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Disaster Command Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            Live database telemetry • Distinguishes AI risk estimates, live observations, and historical records
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/predict" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white">
            New AI Assessment
          </Link>
          <Link to="/map" className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700">
            Open Live Map
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">{s.label}</p>
              <p className="text-3xl font-bold text-white mt-1">{s.value}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/70 flex items-center justify-center ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" /> Historical Disaster Records by Category
            </h2>
            <span className="text-[11px] text-slate-400">Source: EM-DAT / NDMA / IMD</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 12 }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-orange-400" /> Active Alerts
            </h2>
            <Link to="/alerts" className="text-xs text-blue-400 hover:underline">View all</Link>
          </div>
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No active disaster alerts right now.</p>
          ) : (
            <div className="space-y-2.5">
              {alerts.slice(0, 5).map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">{a.title}</span>
                    <RiskBadge level={a.severity} />
                  </div>
                  <p className="text-[11px] text-slate-400">{a.location?.name} • {a.sourceType}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Recent AI Risk Assessments</h2>
          <Link to="/reports" className="text-xs text-blue-400 hover:underline">Export Reports</Link>
        </div>
        {predictions.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            No AI predictions logged yet. Run your first assessment on the AI Risk Prediction page.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Location</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Risk Level</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Model</th>
                  <th className="py-2">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {predictions.map((p) => (
                  <tr key={p.id} className="text-slate-300">
                    <td className="py-2.5 pr-4 font-medium text-white">{p.location?.name}</td>
                    <td className="py-2.5 pr-4">{p.disasterCategory}</td>
                    <td className="py-2.5 pr-4"><RiskBadge level={p.riskLevel} /></td>
                    <td className="py-2.5 pr-4 font-mono">{Number(p.riskScore).toFixed(2)}</td>
                    <td className="py-2.5 pr-4 text-slate-400">{p.modelName}</td>
                    <td className="py-2.5 text-slate-400">{new Date(p.predictedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
