import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Lock, Mail, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../api/client'

export default function LoginPage() {
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [forgotMode, setForgotMode] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [resetMsg, setResetMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(usernameOrEmail, password)
      addToast(`Signed in as ${user.username} (${user.role})`, 'success')
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials or backend unavailable')
    } finally {
      setLoading(false)
    }
  }

  const handleRequestReset = async (e) => {
    e.preventDefault()
    setError('')
    setResetMsg('')
    try {
      const { data } = await api.post('/auth/forgot-password', { email: resetEmail })
      setResetMsg(data.message)
      if (data.resetTokenPreview) setResetToken(data.resetTokenPreview)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not request reset')
    }
  }

  const handleConfirmReset = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/auth/reset-password', { token: resetToken, newPassword })
      setResetMsg(data.message)
      addToast('Password reset successful', 'success')
      setForgotMode(false)
    } catch (err) {
      setError(err.response?.data?.error || 'Reset failed')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050811] flex items-center justify-center p-4">
      <div className="w-full max-w-md surface-panel rounded-2xl p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in to AEGIS AI</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Disaster Prediction & Emergency Response Command</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/40 text-xs text-red-700 dark:text-red-200">{error}</div>
        )}
        {resetMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/40 text-xs text-emerald-700 dark:text-emerald-200">{resetMsg}</div>
        )}

        {!forgotMode ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Username or Email</label>
              <input
                type="text"
                required
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="username or email"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
              <button type="button" onClick={() => setForgotMode(true)} className="hover:text-blue-600 dark:hover:text-cyan-400">
                Forgot password?
              </button>
              <Link to="/register" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                Create an account
              </Link>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleRequestReset} className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Registered Email</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
                  placeholder="user@aegis-ai.local"
                />
                <button type="submit" className="px-3 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white">
                  <Mail className="w-4 h-4" />
                </button>
              </div>
            </form>

            <form onSubmit={handleConfirmReset} className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Reset Token"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
              />
              <button type="submit" className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white">
                Confirm Password Reset
              </button>
            </form>

            <button onClick={() => setForgotMode(false)} className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
