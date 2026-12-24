import React, { useEffect, useState } from 'react'
import { Save, Settings } from 'lucide-react'
import api from '../api/client'
import { useToast } from '../context/ToastContext'

export default function SystemSettingsPage() {
  const { addToast } = useToast()
  const [settings, setSettings] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/settings')
      .then((r) => setSettings(r.data || []))
      .catch(() => setError('Admin role required to manage system settings.'))
  }, [])

  const updateSetting = async (key, value) => {
    await api.patch(`/admin/settings/${key}`, { value })
    addToast(`Updated ${key} = ${value}`, 'success')
  }

  if (error) return <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/40 text-xs text-red-700 dark:text-red-200">{error}</div>

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-500" /> System Configuration
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage operational thresholds, polling intervals, and fallback behavior</p>
      </div>

      <div className="surface-panel rounded-xl p-5 space-y-3">
        {settings.map((s) => (
          <div key={s.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-md">
              <p className="text-xs font-mono font-semibold text-blue-600 dark:text-cyan-400">{s.settingKey}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                value={s.settingValue}
                onChange={(e) => setSettings((prev) => prev.map((x) => (x.id === s.id ? { ...x, settingValue: e.target.value } : x)))}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono w-32"
              />
              <button
                onClick={() => updateSetting(s.settingKey, s.settingValue)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-1"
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
