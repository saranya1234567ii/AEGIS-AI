import React, { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity, AlertTriangle, BarChart3, Bell, BrainCircuit, ChevronLeft, ChevronRight,
  FileText, LayoutDashboard, LogOut, Map, Menu, Moon, Search, Settings, Shield,
  ShieldAlert, Siren, Sun, User, X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import api from '../api/client'
import CommandBackdrop from './CommandBackdrop'
import AegisAssistant from './AegisAssistant'

export default function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [health, setHealth] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    api.get('/health').then((r) => setHealth(r.data)).catch(() => setHealth({ status: 'DOWN' }))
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
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/predict', label: 'AI Predictions', icon: BrainCircuit },
    { to: '/monitoring', label: 'Live Monitoring', icon: Activity },
    { to: '/map', label: 'Disaster Map', icon: Map },
    { to: '/alerts', label: 'Emergency Alerts', icon: Siren },
    { to: '/response', label: 'Response Center', icon: ShieldAlert },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/reports', label: 'Reports', icon: FileText },
    { to: '/profile', label: 'Profile', icon: User },
  ]

  if (user?.role === 'ADMIN') {
    navItems.push(
      { to: '/admin', label: 'Admin Console', icon: Shield },
      { to: '/settings', label: 'Settings', icon: Settings }
    )
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    navigate(`/monitoring?q=${encodeURIComponent(searchQuery.trim())}`)
    setSearchQuery('')
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isHealthy = health?.status === 'UP' && health?.database === 'UP'

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#110b22] text-slate-900 dark:text-[#faf8ff] flex relative">
      <CommandBackdrop />
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1090] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-[1100] surface-panel border-r border-slate-200 dark:border-[#362761] flex flex-col transition-all duration-200 ${
          collapsed ? 'lg:w-[72px]' : 'w-64'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-[#362761]">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#facc15] to-[#eab308] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(250,204,21,0.25)]">
              <Shield className="w-5 h-5 text-[#140d26]" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="font-bold tracking-tight text-slate-900 dark:text-white block leading-none">AEGIS AI</span>
                <span className="text-[10px] text-amber-600 dark:text-[#facc15] font-semibold uppercase tracking-widest">Command</span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-[#facc15] hover:bg-slate-100 dark:hover:bg-[#2a1d4d]"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-amber-50 text-amber-700 border border-amber-300 dark:bg-[#facc15]/15 dark:text-[#facc15] dark:border-[#facc15]/40 dark:shadow-[0_0_16px_rgba(250,204,21,0.12)]'
                    : 'text-slate-600 dark:text-[#b8aed2] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#2a1d4d]/70 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-[#362761] text-xs">
          {user ? (
            <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} gap-2`}>
              {!collapsed && (
                <div className="truncate">
                  <p className="text-slate-900 dark:text-white font-semibold truncate">{user.fullName}</p>
                  <p className="text-[11px] text-amber-600 dark:text-[#fde68a] font-mono">{user.role}</p>
                </div>
              )}
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/15 text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="block w-full text-center py-2 rounded-lg btn-gold">
              {collapsed ? 'In' : 'Sign In'}
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 glass-header px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-[#231842] text-slate-600 dark:text-[#faf8ff]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleSearch} className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 dark:text-[#b8aed2] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search monitored region (e.g. Chennai, Wayanad)..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#8f84ad] focus:outline-none focus:border-[#facc15]"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <div
              title={health ? `Backend: ${health.status} | DB: ${health.database} | AI: ${health.aiService?.status}` : 'Checking status'}
              className={`hidden md:flex items-center gap-2 text-[11px] font-medium px-3 py-1.5 rounded-full border ${
                isHealthy
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-[#fde68a] dark:border-[#facc15]/30'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isHealthy ? 'bg-emerald-500 animate-pulse' : 'bg-[#facc15]'}`} />
              <span>{isHealthy ? 'Systems Operational' : 'Connecting / Degraded'}</span>
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 dark:bg-[#231842] hover:bg-slate-200 dark:hover:bg-[#2e2057] text-slate-600 dark:text-[#facc15] transition"
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-lg bg-slate-100 dark:bg-[#231842] hover:bg-slate-200 dark:hover:bg-[#2e2057] text-slate-600 dark:text-[#faf8ff] transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#facc15] text-[10px] font-bold text-[#140d26] flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 surface-panel rounded-xl p-4 shadow-2xl z-[1000]">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#b8aed2]">Notifications</h4>
                  <button onClick={() => setNotifOpen(false)} className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white">
                    Close
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-[#b8aed2] py-6 text-center">No notifications available.</p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                          n.read
                            ? 'bg-slate-50 dark:bg-[#140d26] border-slate-200 dark:border-[#362761] text-slate-500 dark:text-[#b8aed2]'
                            : 'bg-amber-50 dark:bg-[#facc15]/10 border-amber-200 dark:border-[#facc15]/40 text-slate-900 dark:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold truncate">{n.title}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-[#2a1d4d] font-mono">{n.channel}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] opacity-85">{n.message}</p>
                        {n.deliveryStatus !== 'SENT' && (
                          <p className="mt-1 text-[10px] text-amber-600 dark:text-[#fde68a] flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> {n.deliveryStatus}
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
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#231842] hover:bg-slate-200 dark:hover:bg-[#2e2057] text-xs font-medium"
            >
              <User className="w-3.5 h-3.5 text-amber-600 dark:text-[#facc15]" />
              <span className="hidden sm:inline">{user ? user.username : 'Guest'}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto relative z-10">
          <Outlet />
        </main>
      </div>
      <AegisAssistant />
    </div>
  )
}
