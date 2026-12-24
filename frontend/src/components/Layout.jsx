import React, { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity, AlertTriangle, BarChart3, Bell, BrainCircuit, FileText,
  LayoutDashboard, LogOut, Map, Menu, Settings, Shield, ShieldAlert,
  Siren, User, X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (user) {
      api.get('/me/notifications').then((r) => setNotifications(r.data || [])).catch(() => {})
    }
  }, [user])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markRead = async (id) => {
    try {
      await api.post(`/me/notifications/${id}/read`)
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch {}
  }

  const navItems = [
    { to: '/dashboard', label: 'Command Dashboard', icon: LayoutDashboard },
    { to: '/predict', label: 'AI Risk Prediction', icon: BrainCircuit },
    { to: '/monitoring', label: 'Live Weather', icon: Activity },
    { to: '/map', label: 'Disaster Map', icon: Map },
    { to: '/alerts', label: 'Emergency Alerts', icon: Siren },
    { to: '/response', label: 'Response Center', icon: ShieldAlert },
    { to: '/analytics', label: 'Historical Analytics', icon: BarChart3 },
    { to: '/reports', label: 'Reports & Export', icon: FileText },
    { to: '/profile', label: 'User Profile', icon: User },
  ]

  if (user?.role === 'ADMIN') {
    navItems.push(
      { to: '/admin', label: 'Admin Console', icon: Shield },
      { to: '/settings', label: 'System Settings', icon: Settings }
    )
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#060b19] text-slate-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 glass-panel border-r border-slate-800/80 flex flex-col transform transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-white block leading-none">AEGIS AI</span>
              <span className="text-[10px] text-cyan-400 uppercase tracking-widest">Disaster Command</span>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80 text-xs text-slate-400">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="truncate">
                <p className="text-slate-200 font-semibold truncate">{user.fullName}</p>
                <p className="text-[11px] text-cyan-400">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="block w-full text-center py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium"
            >
              Sign In
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 glass-panel border-b border-slate-800/80 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-800/60 text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Open-Meteo & USGS Integrated</span>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 transition"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 glass-panel rounded-2xl p-4 shadow-2xl z-50 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-white">Notifications</h4>
                  <button onClick={() => setNotifOpen(false)} className="text-xs text-slate-400 hover:text-white">
                    Close
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No notifications yet.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          n.read ? 'bg-slate-900/40 border-slate-800 text-slate-400' : 'bg-blue-950/40 border-blue-500/40 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold truncate">{n.title}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800">{n.channel}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] opacity-85">{n.message}</p>
                        {n.deliveryStatus !== 'SENT' && (
                          <p className="mt-1 text-[10px] text-amber-400 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> {n.deliveryStatus}: {n.errorMessage}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <Link
              to="/profile"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 text-sm text-slate-200"
            >
              <User className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">{user ? user.username : 'Guest'}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
