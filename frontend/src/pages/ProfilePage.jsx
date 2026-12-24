import React, { useEffect, useState } from 'react'
import { Save, User } from 'lucide-react'
import api from '../api/client'
import { useToast } from '../context/ToastContext'

export default function ProfilePage() {
  const { addToast } = useToast()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/me/profile')
      .then((r) => setProfile(r.data))
      .catch(() => setError('Please sign in to manage your profile and notification preferences.'))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.put('/me/profile', profile)
      setProfile(data)
      addToast('Profile and notification preferences saved', 'success')
    } catch {
      addToast('Failed to save profile', 'error')
    }
  }

  if (error) return <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/40 text-xs text-amber-800 dark:text-amber-200">{error}</div>
  if (!profile) return <div className="text-xs text-slate-500">Loading profile...</div>

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <User className="w-6 h-6 text-blue-500" /> User Profile & Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#b8aed2] mt-1">
          Role: <span className="text-blue-600 dark:text-[#facc15] font-mono font-semibold">{profile.role}</span> • @{profile.username}
        </p>
      </div>

      <form onSubmit={handleSave} className="surface-panel rounded-xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Full Name</label>
            <input
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">State</label>
            <input
              value={profile.state}
              onChange={(e) => setProfile({ ...profile, state: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">City</label>
            <input
              value={profile.city}
              onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-sm"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-[#362761] pt-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Notification Channels</h3>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={profile.notificationInApp} onChange={(e) => setProfile({ ...profile, notificationInApp: e.target.checked })} />
            In-App Notifications
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={profile.notificationEmail} onChange={(e) => setProfile({ ...profile, notificationEmail: e.target.checked })} />
            Email Notifications (requires SMTP configuration)
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={profile.notificationSms} onChange={(e) => setProfile({ ...profile, notificationSms: e.target.checked })} />
            SMS Notifications (requires SMS provider configuration)
          </label>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </form>
    </div>
  )
}
