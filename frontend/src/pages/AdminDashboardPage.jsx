import React, { useEffect, useState } from 'react'
import { Activity, Shield, Users } from 'lucide-react'
import api from '../api/client'
import { useToast } from '../context/ToastContext'

export default function AdminDashboardPage() {
  const { addToast } = useToast()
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
    addToast(`Role updated to ${roleName}`, 'success')
    load()
  }

  const toggleStatus = async (id, enabled) => {
    await api.patch(`/admin/users/${id}/status`, { enabled: !enabled })
    addToast(`Account ${!enabled ? 'enabled' : 'disabled'}`, 'info')
    load()
  }

  if (error) return <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/40 text-xs text-red-700 dark:text-red-200">{error}</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-500" /> Admin Command Console
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#b8aed2] mt-1">Manage user roles, account status, service health, and security audit logs</p>
      </div>

      {health && (
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="surface-card rounded-xl p-4">
            <span className="text-slate-500">Spring Boot Backend</span>
            <p className="text-lg font-bold font-mono text-emerald-500 mt-1">{health.status}</p>
          </div>
          <div className="surface-card rounded-xl p-4">
            <span className="text-slate-500">MySQL Database</span>
            <p className="text-lg font-bold font-mono text-emerald-500 mt-1">{health.database}</p>
          </div>
          <div className="surface-card rounded-xl p-4">
            <span className="text-slate-500">Python AI/ML Service</span>
            <p className={`text-lg font-bold font-mono mt-1 ${health.aiService?.status === 'UP' ? 'text-emerald-500' : 'text-red-500'}`}>
              {health.aiService?.status || 'UNKNOWN'}
            </p>
          </div>
        </div>
      )}

      <div className="surface-panel rounded-xl p-5 space-y-3 overflow-x-auto">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-500" /> User & Role Management
        </h2>
        <table className="w-full text-left text-xs">
          <thead className="text-slate-500 border-b border-slate-200 dark:border-[#362761]">
            <tr>
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#362761]/70">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-2.5 pr-4 font-semibold">{u.username}</td>
                <td className="py-2.5 pr-4">{u.email}</td>
                <td className="py-2.5 pr-4">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-300 dark:border-[#3f2d70] text-xs"
                  >
                    {['ADMIN', 'DISASTER_MANAGER', 'RESPONDER', 'NORMAL_USER'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="py-2.5 pr-4">
                  <span className={u.enabled ? 'text-emerald-500 font-medium' : 'text-red-500 font-medium'}>
                    {u.enabled ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-2.5">
                  <button
                    onClick={() => toggleStatus(u.id, u.enabled)}
                    className="px-2.5 py-1 rounded-lg surface-card text-xs font-medium"
                  >
                    {u.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="surface-panel rounded-xl p-5 space-y-3 overflow-x-auto">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Activity className="w-4 h-4 text-orange-500" /> Recent Security Audit Logs
        </h2>
        <table className="w-full text-left text-xs">
          <thead className="text-slate-500 border-b border-slate-200 dark:border-[#362761]">
            <tr>
              <th className="py-2 pr-4">Time</th>
              <th className="py-2 pr-4">User</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#362761]/70">
            {auditLogs.map((l) => (
              <tr key={l.id}>
                <td className="py-2 pr-4 font-mono text-[11px] text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="py-2 pr-4 font-medium">{l.username}</td>
                <td className="py-2 pr-4 text-blue-600 dark:text-[#facc15] font-mono">{l.action}</td>
                <td className="py-2 text-slate-500">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
