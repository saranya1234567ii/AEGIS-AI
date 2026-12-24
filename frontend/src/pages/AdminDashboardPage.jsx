import React, { useEffect, useState } from 'react'
import { Activity, Shield, Users } from 'lucide-react'
import api from '../api/client'

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [health, setHealth] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [uRes, aRes, hRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/audit-logs?size=15'),
        api.get('/health'),
      ])
      setUsers(uRes.data || [])
      setAuditLogs(aRes.data?.content || [])
      setHealth(hRes.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Admin role required to view this console.')
    }
  }

  useEffect(() => { load() }, [])

  const changeRole = async (id, roleName) => {
    await api.patch(`/admin/users/${id}/role`, { roleName })
    load()
  }

  const toggleStatus = async (id, enabled) => {
    await api.patch(`/admin/users/${id}/status`, { enabled: !enabled })
    load()
  }

  if (error) return <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">{error}</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-400" /> Admin Command Console
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage user roles, account status, service health, and security audit logs</p>
      </div>

      {health && (
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="glass-card rounded-xl p-4">
            <span className="text-slate-400">Spring Boot Backend</span>
            <p className="text-lg font-bold text-emerald-400 mt-1">{health.status}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <span className="text-slate-400">MySQL Database</span>
            <p className="text-lg font-bold text-emerald-400 mt-1">{health.database}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <span className="text-slate-400">Python AI/ML Service</span>
            <p className={`text-lg font-bold mt-1 ${health.aiService?.status === 'UP' ? 'text-emerald-400' : 'text-red-400'}`}>
              {health.aiService?.status || 'UNKNOWN'}
            </p>
          </div>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-5 space-y-3 overflow-x-auto">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" /> User & Role Management
        </h2>
        <table className="w-full text-left text-xs">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {users.map((u) => (
              <tr key={u.id} className="text-slate-300">
                <td className="py-2.5 pr-4 font-semibold text-white">{u.username}</td>
                <td className="py-2.5 pr-4">{u.email}</td>
                <td className="py-2.5 pr-4">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    {['ADMIN', 'DISASTER_MANAGER', 'RESPONDER', 'NORMAL_USER'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="py-2.5 pr-4">
                  <span className={u.enabled ? 'text-emerald-400' : 'text-red-400'}>
                    {u.enabled ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-2.5">
                  <button
                    onClick={() => toggleStatus(u.id, u.enabled)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    {u.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="glass-panel rounded-2xl p-5 space-y-3 overflow-x-auto">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-orange-400" /> Recent Audit Logs
        </h2>
        <table className="w-full text-left text-xs">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">Time</th>
              <th className="py-2 pr-4">User</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {auditLogs.map((l) => (
              <tr key={l.id} className="text-slate-300">
                <td className="py-2 pr-4 font-mono text-[11px]">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="py-2 pr-4 text-white">{l.username}</td>
                <td className="py-2 pr-4 text-cyan-300">{l.action}</td>
                <td className="py-2 text-slate-400">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
