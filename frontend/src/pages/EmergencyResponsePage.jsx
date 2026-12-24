import React, { useEffect, useState } from 'react'
import { CheckSquare, Compass, PhoneCall, ShieldAlert, Users } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import RiskBadge from '../components/RiskBadge'

const CHECKLIST = [
  '72-hour drinking water & non-perishable food reserve',
  'Waterproof pouch for Aadhaar, medical & property documents',
  'Charged power banks, battery radio, and LED flashlight',
  'First-aid kit and 7-day essential prescription medicines',
  'Pre-identified local relief shelter & evacuation route',
]

export default function EmergencyResponsePage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [contacts, setContacts] = useState([])
  const [teams, setTeams] = useState([])
  const [incidents, setIncidents] = useState([])
  const [locations, setLocations] = useState([])
  const [checked, setChecked] = useState({})
  const [form, setForm] = useState({ locationId: '', title: '', description: '', disasterCategory: 'FLOOD', severity: 'HIGH', affectedPeopleEstimate: 0 })

  const load = async () => {
    const [cRes, tRes, lRes] = await Promise.all([
      api.get('/emergency/contacts'),
      api.get('/emergency/teams'),
      api.get('/locations'),
    ])
    setContacts(cRes.data || [])
    setTeams(tRes.data || [])
    setLocations(lRes.data || [])
    if (!form.locationId && lRes.data?.length) setForm((f) => ({ ...f, locationId: String(lRes.data[0].id) }))

    if (user) {
      const iRes = await api.get('/emergency/incidents?size=20').catch(() => ({ data: { content: [] } }))
      setIncidents(iRes.data?.content || [])
    }
  }

  useEffect(() => { load().catch(() => {}) }, [user])

  const handleReport = async (e) => {
    e.preventDefault()
    try {
      await api.post('/emergency/incidents', { ...form, locationId: Number(form.locationId) })
      setForm({ ...form, title: '', description: '', affectedPeopleEstimate: 0 })
      addToast('Incident reported to Emergency Operations', 'success')
      load()
    } catch (err) {
      addToast(err.response?.data?.error || 'Sign in required to report incidents', 'error')
    }
  }

  const updateStatus = async (id, status) => {
    await api.patch(`/emergency/incidents/${id}/status`, { status })
    addToast(`Incident #${id} marked ${status}`, 'success')
    load()
  }

  const assignTeam = async (incidentId, teamId) => {
    if (!teamId) return
    await api.post(`/emergency/incidents/${incidentId}/assign`, { teamId: Number(teamId), notes: 'Dispatched via Command Center' })
    addToast('Response team dispatched', 'success')
    load()
  }

  const canManage = user && ['ADMIN', 'DISASTER_MANAGER'].includes(user.role)
  const canUpdate = user && ['ADMIN', 'DISASTER_MANAGER', 'RESPONDER'].includes(user.role)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-orange-500" /> Emergency Response Center
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Official public helplines, response unit dispatch, evacuation guidance, and incident tracking
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface-panel rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-emerald-500" /> Verified Official Public Helplines
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {contacts.map((c) => (
              <div key={c.id} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold">{c.organizationName}</p>
                  <p className="text-[11px] text-slate-500">{c.category} • {c.address}</p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-mono text-sm font-bold">
                  {c.phoneNumber}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-panel rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-blue-500" /> Preparedness & Evacuation
          </h2>
          <div className="space-y-2">
            {CHECKLIST.map((item, idx) => (
              <label key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!checked[idx]}
                  onChange={() => setChecked({ ...checked, [idx]: !checked[idx] })}
                  className="mt-0.5"
                />
                <span className={checked[idx] ? 'line-through text-slate-400' : ''}>{item}</span>
              </label>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-500/30 text-[11px] text-blue-800 dark:text-blue-200 flex items-start gap-2">
            <Compass className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
            <span>Follow District Collectorate / SDMA shelter advisories and avoid flooded underpasses or unstable hill slopes.</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={handleReport} className="surface-panel rounded-xl p-5 space-y-3 h-fit">
          <h2 className="text-sm font-semibold">Report Emergency Incident</h2>
          <select
            value={form.locationId}
            onChange={(e) => setForm({ ...form, locationId: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
          >
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}, {l.state}</option>)}
          </select>
          <input
            required
            placeholder="Incident Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.disasterCategory}
              onChange={(e) => setForm({ ...form, disasterCategory: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            >
              {['FLOOD', 'CYCLONE', 'LANDSLIDE', 'HEATWAVE', 'WILDFIRE', 'EARTHQUAKE'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            >
              {['LOW', 'MODERATE', 'HIGH', 'CRITICAL'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <textarea
            required
            rows={3}
            placeholder="Incident details, landmarks, immediate needs..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
          />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-semibold text-white">
            Submit Incident Report
          </button>
        </form>

        <div className="lg:col-span-2 surface-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" /> Active Incidents & Team Dispatch
            </h2>
            <span className="text-xs text-slate-500">{teams.length} Response Units</span>
          </div>
          {incidents.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No incidents reported yet (sign in to view/manage incidents).</p>
          ) : (
            <div className="space-y-3">
              {incidents.map((inc) => (
                <div key={inc.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{inc.title}</span>
                    <div className="flex items-center gap-2">
                      <RiskBadge level={inc.severity} />
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300">
                        {inc.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{inc.description}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {canManage && (
                      <select
                        defaultValue=""
                        onChange={(e) => assignTeam(inc.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[11px]"
                      >
                        <option value="">Assign Response Team...</option>
                        {teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.status})</option>)}
                      </select>
                    )}
                    {canUpdate && inc.status !== 'CLOSED' && (
                      <button
                        onClick={() => updateStatus(inc.id, 'CLOSED')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold"
                      >
                        Mark Closed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
