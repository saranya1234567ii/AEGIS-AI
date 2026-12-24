import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity, AlertOctagon, BrainCircuit, CloudRain, Cpu,
  MapPin, ShieldAlert, Siren, Thermometer, Wind
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'
import { PageLoader } from '../components/Skeleton'

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [predictions, setPredictions] = useState([])
  const [locations, setLocations] = useState([])
  const [selectedLocId, setSelectedLocId] = useState('')
  const [weather, setWeather] = useState(null)
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/analytics/summary'),
      api.get('/alerts/active'),
      api.get('/locations'),
      api.get('/health').catch(() => ({ data: null })),
      api.get('/predictions?size=6').catch(() => ({ data: { content: [] } })),
    ])
      .then(([sumRes, alertRes, locRes, healthRes, predRes]) => {
        setSummary(sumRes.data)
        setAlerts(alertRes.data || [])
        setLocations(locRes.data || [])
        setHealth(healthRes.data)
        setPredictions(predRes.data?.content || [])
        if (locRes.data?.length) {
          setSelectedLocId(String(locRes.data[0].id))
        }
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load dashboard telemetry'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedLocId) return
    api.get(`/weather/location/${selectedLocId}`)
      .then((r) => setWeather(r.data))
      .catch(() => setWeather({ connectionError: 'Weather API unavailable', isStale: true }))
  }, [selectedLocId])

  if (loading) return <PageLoader />

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/40 text-sm text-red-700 dark:text-red-200">
        {error}
      </div>
    )
  }

  const chartData = Object.entries(summary?.historicalCategoryDistribution || {}).map(([name, count]) => ({
    name,
    count,
  }))

  const stats = [
    { label: 'Active Alerts', value: summary?.activeAlerts ?? 0, icon: Siren, accent: 'text-orange-500' },
    { label: 'Critical / High Alerts', value: summary?.criticalAlerts ?? 0, icon: AlertOctagon, accent: 'text-red-500' },
    { label: 'Total AI Predictions', value: summary?.totalPredictions ?? 0, icon: BrainCircuit, accent: 'text-blue-500' },
    { label: 'Open Incidents', value: summary?.openIncidents ?? 0, icon: ShieldAlert, accent: 'text-cyan-500' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Command Center Overview</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Live database telemetry • Monitored Stations: {summary?.totalMonitoredLocations ?? 0}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/predict" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition">
            New AI Assessment
          </Link>
          <Link to="/map" className="px-4 py-2 rounded-lg surface-panel text-xs font-semibold hover:border-blue-500/40 transition">
            Open Disaster Map
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="surface-card rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-3xl font-bold font-mono mt-1">{s.value}</p>
            </div>
            <div className={`w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center ${s.accent}`}>
              <s.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Live Weather + System Health */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface-panel rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-500" /> Live Regional Weather Overview
            </h2>
            <select
              value={selectedLocId}
              onChange={(e) => setSelectedLocId(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}, {l.state}</option>
              ))}
            </select>
          </div>
          {weather ? (
            weather.connectionError ? (
              <p className="text-xs text-amber-500">{weather.connectionError}</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-orange-500" /> Temp</span>
                  <span className="text-lg font-bold font-mono mt-1 block">{weather.temperatureC} °C</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-blue-500" /> Wind</span>
                  <span className="text-lg font-bold font-mono mt-1 block">{weather.windSpeedKmh} km/h</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 flex items-center gap-1"><CloudRain className="w-3.5 h-3.5 text-cyan-500" /> Rainfall</span>
                  <span className="text-lg font-bold font-mono mt-1 block">{weather.rainfallMm} mm</span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 block">Condition</span>
                  <span className="text-xs font-semibold mt-2 block">{weather.weatherCondition}</span>
                </div>
              </div>
            )
          ) : (
            <p className="text-xs text-slate-400">Loading weather...</p>
          )}
        </div>

        <div className="surface-panel rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-500" /> System Health Panel
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">Spring Boot API</span>
              <span className="font-mono font-semibold text-emerald-500">{health?.status || 'UNKNOWN'}</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">Aiven MySQL</span>
              <span className="font-mono font-semibold text-emerald-500">{health?.database || 'UNKNOWN'}</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">Python AI Engine</span>
              <span className={`font-mono font-semibold ${health?.aiService?.status === 'UP' ? 'text-emerald-500' : 'text-amber-500'}`}>
                {health?.aiService?.status || 'UNKNOWN'} ({health?.aiService?.model_count ?? 0})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts & Alerts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-500" /> Historical Disaster Distribution
            </h2>
            <span className="text-[11px] text-slate-400">Source: EM-DAT / NDMA / IMD</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-panel rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-orange-500" /> Active Alerts
            </h2>
            <Link to="/alerts" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">View all</Link>
          </div>
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No active alerts.</p>
          ) : (
            <div className="space-y-2.5">
              {alerts.slice(0, 5).map((a) => (
                <div key={a.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{a.title}</span>
                    <RiskBadge level={a.severity} />
                  </div>
                  <p className="text-[11px] text-slate-500">{a.location?.name} • {a.sourceType}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Predictions */}
      <div className="surface-panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Recent AI Risk Assessments</h2>
          <Link to="/reports" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">Export Reports</Link>
        </div>
        {predictions.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No AI predictions logged yet (sign in to view/run assessments).
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Location</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Risk Level</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Model</th>
                  <th className="py-2">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {predictions.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-medium">{p.location?.name}</td>
                    <td className="py-2.5 pr-4">{p.disasterCategory}</td>
                    <td className="py-2.5 pr-4"><RiskBadge level={p.riskLevel} /></td>
                    <td className="py-2.5 pr-4 font-mono">{Number(p.riskScore).toFixed(2)}</td>
                    <td className="py-2.5 pr-4 text-slate-500">{p.modelName}</td>
                    <td className="py-2.5 text-slate-500">{new Date(p.predictedAt).toLocaleString()}</td>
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
