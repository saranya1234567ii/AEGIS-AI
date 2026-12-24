import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    phone: '',
    state: 'Tamil Nadu',
    city: 'Chennai',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#060b19] flex items-center justify-center p-4">
      <div className="w-full max-w-lg glass-panel rounded-2xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Create AEGIS AI Account</h1>
          <p className="text-xs text-slate-400 mt-1">Register for regional disaster alerts and AI risk monitoring</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <input
            required
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <input
            placeholder="Phone (optional)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <input
            placeholder="State (e.g. Tamil Nadu)"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <input
            placeholder="City (e.g. Chennai)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
