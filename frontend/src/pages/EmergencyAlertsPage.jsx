import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertOctagon, CheckCircle2, Plus, Search, Siren, X } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import RiskBadge from '../components/RiskBadge'

export default function EmergencyAlertsPage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [alerts, setAlerts] = useState([])
  const [locations, setLocations] = useState([])
  const [search, setSearch] = useState('')
  const [sevFilter, setSevFilter] = useState('ALL')
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [form, setForm] = useState({
    locationId: '',
    title: '',
    message: '',
    disasterCategory: 'FLOOD',
    severity: 'HIGH',
    sourceType: 'AI_RISK_ESTIMATE',
    expiryHours: 24,
  })

  const load = async () => {
    const [aRes, lRes] = await Promise.all([api.get('/alerts?size=40'), api.get('/locations')])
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
    try {
      await api.post('/alerts', { ...form, locationId: Number(form.locationId) })
      setForm({ ...form, title: '', message: '' })
      addToast('Alert published and notifications queued', 'success')
      load()
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to publish alert', 'error')
    }
  }

  const handleAck = async (id) => {
    try {
      await api.post(`/alerts/${id}/acknowledge`)
      addToast('Alert acknowledged', 'success')
      load()
    } catch {
      addToast('Failed to acknowledge alert', 'error')
    }
  }

  const criticalActive = alerts.filter((a) => a.active && ['CRITICAL', 'VERY_HIGH'].includes(a.severity))
  const filtered = alerts.filter((a) => {
    const matchesSev = sevFilter === 'ALL' || a.severity === sevFilter
    const q = search.trim().toLowerCase()
    const matchesQ = !q || a.title.toLowerCase().includes(q) || a.location?.name?.toLowerCase().includes(q)
    return matchesSev && matchesQ
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Siren className="w-6 h-6 text-red-500" /> Emergency Alert Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#b8aed2] mt-1">
            Regional alerts distinguishing AI risk estimates, live observations, and official warnings
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alerts..."
              className="pl-8 pr-3 py-1.5 rounded-lg surface-panel text-xs"
            />
          </div>
          <select
            value={sevFilter}
            onChange={(e) => setSevFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg surface-panel text-xs"
          >
            <option value="ALL">All Priorities</option>
            {['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH', 'CRITICAL'].map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {criticalActive.length > 0 && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-300 dark:border-red-500/50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertOctagon className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-red-800 dark:text-red-200">{criticalActive.length} Active High-Priority Alert(s)</p>
              <p className="text-red-700 dark:text-red-300">{criticalActive[0].title} — {criticalActive[0].location?.name}</p>
            </div>
          </div>
          <button onClick={() => setSelectedAlert(criticalActive[0])} className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold shrink-0">
            Inspect
          </button>
        </div>
      )}

      {canManage && (
        <form onSubmit={handleCreate} className="surface-panel rounded-xl p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Plus className="w-4 h-4 text-blue-500" /> Broadcast Regional Alert
          </div>
          <select
            value={form.locationId}
            onChange={(e) => setForm({ ...form, locationId: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
          >
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}, {l.state}</option>)}
          </select>
          <select
            value={form.disasterCategory}
            onChange={(e) => setForm({ ...form, disasterCategory: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
          >
            {['FLOOD', 'CYCLONE', 'EARTHQUAKE', 'LANDSLIDE', 'DROUGHT', 'EXTREME_RAINFALL', 'HEATWAVE', 'WILDFIRE'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
          >
            {['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH', 'CRITICAL'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            required
            placeholder="Alert Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
          />
          <select
            value={form.sourceType}
            onChange={(e) => setForm({ ...form, sourceType: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
          >
            <option value="AI_RISK_ESTIMATE">AI Risk Estimate</option>
            <option value="LIVE_OBSERVATION">Live Observation</option>
            <option value="OFFICIAL_WARNING">Official Warning</option>
          </select>
          <textarea
            required
            rows={2}
            placeholder="Alert guidance and recommended actions..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="sm:col-span-2 lg:col-span-3 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white w-fit">
            Publish Alert
          </button>
        </form>
      )}

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="surface-panel rounded-xl p-10 text-center text-xs text-slate-500">No alerts match your filters.</div>
        ) : (
          filtered.map((a) => (
            <div
              key={a.id}
              onClick={() => setSelectedAlert(a)}
              className="surface-card rounded-xl p-5 flex flex-wrap items-start justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <RiskBadge level={a.severity} />
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-[#261a47] font-medium">{a.disasterCategory}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-[#261a47] text-slate-500">{a.sourceType}</span>
                  <span className="text-xs text-slate-500">{a.location?.name}, {a.location?.state}</span>
                </div>
                <h3 className="text-base font-semibold">{a.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{a.message}</p>
                <p className="text-[11px] text-slate-400">Issued: {new Date(a.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                {user && !a.acknowledged && (
                  <button
                    onClick={() => handleAck(a.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledge
                  </button>
                )}
                {a.acknowledged && <span className="text-xs font-medium text-emerald-500">Acknowledged</span>}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Alert Detail Drawer */}
      <AnimatePresence>
        {selectedAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
            onClick={() => setSelectedAlert(null)}
          >
            <motion.div
              initial={{ x: 360 }}
              animate={{ x: 0 }}
              exit={{ x: 360 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md surface-panel h-full p-6 space-y-5 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#362761] pb-4">
                <h3 className="font-bold text-base">Alert Detail</h3>
                <button onClick={() => setSelectedAlert(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2">
                  <RiskBadge level={selectedAlert.severity} />
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#261a47] font-mono">{selectedAlert.disasterCategory}</span>
                </div>
                <h4 className="text-lg font-bold">{selectedAlert.title}</h4>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedAlert.message}</p>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761] space-y-1.5">
                  <p><span className="text-slate-500">Region:</span> {selectedAlert.location?.name}, {selectedAlert.location?.state}</p>
                  <p><span className="text-slate-500">Source Type:</span> {selectedAlert.sourceType}</p>
                  <p><span className="text-slate-500">Issued:</span> {new Date(selectedAlert.createdAt).toLocaleString()}</p>
                  <p><span className="text-slate-500">Status:</span> {selectedAlert.active ? 'Active' : 'Inactive'}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
