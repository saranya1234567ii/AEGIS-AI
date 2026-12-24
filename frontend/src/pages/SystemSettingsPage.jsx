import React, { useEffect, useState } from 'react'
import { Save, Settings } from 'lucide-react'
import api from '../api/client'

export default function SystemSettingsPage() {
  const [settings, setSettings] = useState([])
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/settings')
      .then((r) => setSettings(r.data || []))
      .catch(() => setError('Admin role required to manage system settings.'))
  }, [])

  const updateSetting = async (key, value) => {
    setMsg('')
    await api.patch(`/admin/settings/${key}`, { value })
    setMsg(`Updated ${key} = ${value}`)
  }

  if (error) return <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">{error}</div>

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-cyan-400" /> System Configuration
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage operational thresholds, polling intervals, and fallback behavior</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200">{msg}</div>}

      <div className="glass-panel rounded-2xl p-5 space-y-4">
        {settings.map((s) => (
          <div key={s.id} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-md">
              <p className="text-xs font-mono font-semibold text-cyan-300">{s.settingKey}</p>
              <p className="text-xs text-slate-400 mt-0.5">{s.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                value={s.settingValue}
                onChange={(e) => setSettings((prev) => prev.map((x) => (x.id === s.id ? { ...x, settingValue: e.target.value } : x)))}
                className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-mono w-32"
              />
              <button
                onClick={() => updateSetting(s.settingKey, s.settingValue)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs text-white flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
