import React, { useEffect, useState } from 'react'
import { Save, User } from 'lucide-react'
import api from '../api/client'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/me/profile')
      .then((r) => setProfile(r.data))
      .catch(() => setError('Please sign in to manage your profile and notification preferences.'))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      const { data } = await api.put('/me/profile', profile)
      setProfile(data)
      setMsg('Profile and notification preferences updated.')
    } catch {
      setError('Failed to save profile.')
    }
  }

  if (error) return <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200">{error}</div>
  if (!profile) return <div className="text-xs text-slate-400">Loading profile...</div>

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <User className="w-6 h-6 text-cyan-400" /> User Profile & Preferences
        </h1>
        <p className="text-xs text-slate-400 mt-1">Role: <span className="text-cyan-300 font-semibold">{profile.role}</span> • @{profile.username}</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200">{msg}</div>}

      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Full Name</label>
            <input
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">State</label>
            <input
              value={profile.state}
              onChange={(e) => setProfile({ ...profile, state: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">City</label>
            <input
              value={profile.city}
              onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <div className="border-t border-slate-800 pt-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Notification Channels</h3>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={profile.notificationInApp} onChange={(e) => setProfile({ ...profile, notificationInApp: e.target.checked })} />
            In-App Notifications
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={profile.notificationEmail} onChange={(e) => setProfile({ ...profile, notificationEmail: e.target.checked })} />
            Email Notifications (requires SMTP configuration)
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={profile.notificationSms} onChange={(e) => setProfile({ ...profile, notificationSms: e.target.checked })} />
            SMS Notifications (requires SMS provider configuration)
          </label>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </form>
    </div>
  )
}
