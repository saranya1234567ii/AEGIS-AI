import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity, ArrowRight, BarChart3, BrainCircuit, CheckCircle2, Globe,
  MapPin, Moon, Radio, Shield, ShieldAlert, Siren, Sun
} from 'lucide-react'
import api from '../api/client'
import { useTheme } from '../context/ThemeContext'
import CommandBackdrop from '../components/CommandBackdrop'
import AegisAssistant from '../components/AegisAssistant'

const CATEGORIES = [
  'Flood', 'Cyclone', 'Earthquake Hazard', 'Landslide',
  'Drought', 'Extreme Rainfall', 'Heatwave', 'Wildfire'
]

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme()
  const [health, setHealth] = useState(null)

  useEffect(() => {
    api.get('/health').then((r) => setHealth(r.data)).catch(() => setHealth({ status: 'DOWN' }))
  }, [])

  const isConnected = health?.status === 'UP' && health?.database === 'UP'

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#110b22] text-slate-900 dark:text-[#faf8ff] flex flex-col relative">
      <CommandBackdrop intense />
      {/* Header */}
      <header className="glass-header sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#facc15] to-[#eab308] flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight block leading-none">AEGIS AI</span>
              <span className="text-[10px] text-blue-600 dark:text-[#facc15] font-semibold uppercase tracking-widest">Disaster Intelligence</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-300">
            <a href="#capabilities" className="hover:text-blue-600 dark:hover:text-white">Capabilities</a>
            <a href="#ai-engine" className="hover:text-blue-600 dark:hover:text-white">AI Models</a>
            <a href="#workflow" className="hover:text-blue-600 dark:hover:text-white">Response</a>
            <Link to="/map" className="hover:text-blue-600 dark:hover:text-white">Live Map</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 dark:bg-[#261a47]/80 text-slate-600 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/login" className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 px-3 py-2">
              Sign In
            </Link>
            <Link to="/dashboard" className="text-xs font-semibold btn-gold px-4 py-2 rounded-lg shadow-sm transition">
              Command Center
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. Hero */}
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-[#362761]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#facc15]/15 via-[#581c87]/10 to-transparent pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200 dark:border-[#362761] bg-white dark:bg-[#191130] text-xs font-medium">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                <span className="text-slate-700 dark:text-slate-300">
                  {isConnected ? 'Live Telemetry Connected • Open-Meteo & USGS' : 'System Status Checking...'}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-[#facc15]">
                  AEGIS AI — INTELLIGENT DISASTER PREDICTION & RESPONSE
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
                  Predict Earlier. Respond Faster. Protect More Lives.
                </h1>
              </div>

              <p className="text-base sm:text-lg text-slate-600 dark:text-[#b8aed2] max-w-2xl leading-relaxed">
                An enterprise disaster intelligence platform uniting live Open-Meteo weather feeds, authoritative USGS seismic catalogs, Scikit-learn risk models, and coordinated emergency dispatch.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg btn-gold text-sm font-semibold shadow-sm transition"
                >
                  Open Command Center <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/predict"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg surface-panel hover:border-blue-500/40 text-sm font-semibold transition"
                >
                  Run AI Risk Assessment
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg surface-panel hover:border-cyan-500/40 text-sm font-semibold transition"
                >
                  <MapPin className="w-4 h-4 text-cyan-500" /> Explore Live Map
                </Link>
              </div>
            </motion.div>

            {/* Right Telemetry Summary Card */}
            <div className="lg:col-span-5">
              <div className="surface-panel rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#362761] pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#b8aed2] flex items-center gap-2">
                    <Radio className="w-4 h-4 text-cyan-500" /> Platform Architecture Status
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${isConnected ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-500/15 text-slate-400'}`}>
                    {isConnected ? 'OPERATIONAL' : 'STANDBY'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">ML Models Active</span>
                    <span className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1 block">
                      {health?.aiService?.model_count ?? 7} / 7
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Seismic Feed</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white mt-2 block">USGS FDSN API</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Weather Stream</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white mt-2 block">Open-Meteo Live</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Cloud Database</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white mt-2 block">
                      {health?.database === 'UP' ? 'Aiven MySQL UP' : 'MySQL 8.0'}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#b8aed2] leading-relaxed">
                  Scientific Integrity: AEGIS AI explicitly separates live observations, historical disaster records, AI-generated risk estimates, and official government warnings.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Platform Capabilities */}
        <section id="capabilities" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl font-bold tracking-tight">Enterprise Capabilities</h2>
            <p className="text-sm text-slate-600 dark:text-[#b8aed2] mt-1">
              Built for emergency operations centers, regional authorities, and public preparedness.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: BrainCircuit, title: 'Multi-Hazard AI Engine', desc: '7 trained Scikit-learn RandomForest pipelines plus live USGS seismic hazard queries with factor explanations.' },
              { icon: Activity, title: 'Live Weather Telemetry', desc: 'Real-time temperature, humidity, wind, pressure, and rainfall via Open-Meteo with honest stale-cache fallback.' },
              { icon: Globe, title: 'Geospatial Command Map', desc: 'Interactive Leaflet map with risk-tier markers, layer switching, and click-to-inspect station telemetry.' },
              { icon: Siren, title: 'Incident & Alert Dispatch', desc: 'Role-based alert broadcasting, official NDMA/SDMA helplines (112, 1070, 108), and team assignment.' },
            ].map((item) => (
              <div key={item.title} className="surface-card rounded-xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-[#facc15]">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-sm">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-[#b8aed2] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. AI Disaster Intelligence & 4. Live Monitoring */}
        <section id="ai-engine" className="border-y border-slate-200 dark:border-[#362761] bg-white/60 dark:bg-[#170f2e]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-[#facc15]">8 Supported Hazard Categories</span>
              <h2 className="text-2xl font-bold">Transparent AI Risk Assessment</h2>
              <p className="text-sm text-slate-600 dark:text-[#b8aed2] leading-relaxed">
                Every risk assessment returns a normalized risk score (LOW to CRITICAL), contributing meteorological factors, preventive actions, model metadata, and explicit disclaimers.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {CATEGORIES.map((c) => (
                  <span key={c} className="px-3 py-1.5 rounded-lg surface-panel text-xs font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div className="surface-panel rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Live Monitoring & Map Preview
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#b8aed2] leading-relaxed">
                Monitor stations across Tamil Nadu, Kerala, Karnataka, and Andhra Pradesh with real-time Open-Meteo telemetry and historical EM-DAT / NDMA disaster baselines.
              </p>
              <div className="flex gap-3 pt-1">
                <Link to="/monitoring" className="px-4 py-2 rounded-lg btn-gold text-xs font-semibold">
                  View Live Weather
                </Link>
                <Link to="/map" className="px-4 py-2 rounded-lg surface-panel text-xs font-semibold">
                  Launch Disaster Map
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Emergency Response Workflow & 6. Analytics */}
        <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-8">
          <div className="surface-panel rounded-2xl p-6 space-y-3">
            <ShieldAlert className="w-6 h-6 text-orange-500" />
            <h3 className="text-lg font-bold">Emergency Response Workflow</h3>
            <p className="text-xs text-slate-600 dark:text-[#b8aed2] leading-relaxed">
              Citizens report field incidents; Disaster Managers dispatch NDRF/SDRF units; Field Responders update containment status; all actions are recorded in immutable audit logs.
            </p>
            <Link to="/response" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-[#facc15] pt-1">
              Open Response Center <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="surface-panel rounded-2xl p-6 space-y-3">
            <BarChart3 className="w-6 h-6 text-blue-500" />
            <h3 className="text-lg font-bold">Analytics & Audit-Ready Reports</h3>
            <p className="text-xs text-slate-600 dark:text-[#b8aed2] leading-relaxed">
              Explore historical disaster trends, regional comparisons, and prediction logs with one-click CSV and PDF exports generated directly from persisted database records.
            </p>
            <Link to="/analytics" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-[#facc15] pt-1">
              Explore Analytics <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-[#362761] py-8 px-4 sm:px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-[#b8aed2]">
          <span>© 2026 AEGIS AI — Intelligent Disaster Prediction & Emergency Response</span>
          <span>Powered by Spring Boot, FastAPI, Scikit-learn, Open-Meteo & USGS</span>
        </div>
      </footer>
      <AegisAssistant />
    </div>
  )
}
