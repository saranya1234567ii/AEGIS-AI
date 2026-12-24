import React, { useEffect, useState } from 'react'
import { CheckCircle2, Plus, Siren } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import RiskBadge from '../components/RiskBadge'

export default function EmergencyAlertsPage() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [locations, setLocations] = useState([])
  const [form, setForm] = useState({
    locationId: '',
    title: '',
    message: '',
    disasterCategory: 'FLOOD',
    severity: 'HIGH',
    sourceType: 'AI_RISK_ESTIMATE',
    expiryHours: 24,
  })
  const [statusMsg, setStatusMsg] = useState('')

  const load = async () => {
    const [aRes, lRes] = await Promise.all([api.get('/alerts?size=30'), api.get('/locations')])
    setAlerts(aRes.data?.content || [])
    setLocations(lRes.data || [])
    if (!form.locationId && lRes.data?.length) {
      setForm((f) => ({ ...f, locationId: String(lRes.data[0].id) }))
    }
  }

  useEffect(() => { load().catch(() => {}) }, [])

  const canManage = user && ['ADMIN', 'DISASTER_MANAGER'].includes(user.role)

  const handleCreate = async (e) => {
    e.preventDefault()
    setStatusMsg('')
    try {
      await api.post('/alerts', { ...form, locationId: Number(form.locationId) })
      setForm({ ...form, title: '', message: '' })
      setStatusMsg('Alert published and in-app/configured notifications queued.')
      load()
    } catch (err) {
      setStatusMsg(err.response?.data?.error || 'Failed to publish alert')
    }
  }

  const handleAck = async (id) => {
    await api.post(`/alerts/${id}/acknowledge`)
    load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Siren className="w-6 h-6 text-red-400" /> Emergency Alert System
        </h1>
        <p className="text-xs text-slate-400 mt-1">Regional alerts with clear distinction between AI estimates and official advisories</p>
      </div>

      {statusMsg && <div className="p-3 rounded-xl bg-blue-500/15 border border-blue-500/40 text-xs text-blue-200">{statusMsg}</div>}

      {canManage && (
        <form onSubmit={handleCreate} className="glass-panel rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Plus className="w-4 h-4 text-cyan-400" /> Broadcast New Regional Alert
          </div>
          <select
            value={form.locationId}
            onChange={(e) => setForm({ ...form, locationId: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}, {l.state}</option>)}
          </select>
          <select
            value={form.disasterCategory}
            onChange={(e) => setForm({ ...form, disasterCategory: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            {['FLOOD', 'CYCLONE', 'EARTHQUAKE', 'LANDSLIDE', 'DROUGHT', 'EXTREME_RAINFALL', 'HEATWAVE', 'WILDFIRE'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            {['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH', 'CRITICAL'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            required
            placeholder="Alert Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <select
            value={form.sourceType}
            onChange={(e) => setForm({ ...form, sourceType: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="AI_RISK_ESTIMATE">AI Risk Estimate</option>
            <option value="LIVE_OBSERVATION">Live Observation</option>
            <option value="OFFICIAL_WARNING">Official Warning</option>
          </select>
          <textarea
            required
            rows={2}
            placeholder="Alert message and evacuation/safety guidance..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="sm:col-span-2 lg:col-span-3 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white">
            Publish Alert
          </button>
        </form>
      )}

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-xs text-slate-400">No alerts recorded.</div>
        ) : (
          alerts.map((a) => (
            <div key={a.id} className="glass-card rounded-2xl p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <RiskBadge level={a.severity} />
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300">{a.disasterCategory}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">{a.sourceType}</span>
                  <span className="text-xs text-slate-400">{a.location?.name}, {a.location?.state}</span>
                </div>
                <h3 className="text-base font-semibold text-white pt-1">{a.title}</h3>
                <p className="text-xs text-slate-300">{a.message}</p>
                <p className="text-[11px] text-slate-500">Issued: {new Date(a.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                {user && !a.acknowledged && (
                  <button
                    onClick={() => handleAck(a.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledge
                  </button>
                )}
                {a.acknowledged && <span className="text-xs text-emerald-400">Acknowledged</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
