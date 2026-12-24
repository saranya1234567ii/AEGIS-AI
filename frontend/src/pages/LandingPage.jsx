import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Activity, ArrowRight, BrainCircuit, Map, Shield, Siren } from 'lucide-react'

export default function LandingPage() {
  const features = [
    { icon: BrainCircuit, title: '8-Category AI Risk Engine', desc: 'Scikit-learn & physical-threshold models for Flood, Cyclone, Landslide, Heatwave, Drought, Wildfire, Extreme Rainfall & USGS Seismic Hazard.' },
    { icon: Activity, title: 'Live Open-Meteo Telemetry', desc: 'Real-time temperature, humidity, wind, pressure, rainfall, and 5-day forecasts across Tamil Nadu, Kerala, Karnataka, and Andhra Pradesh.' },
    { icon: Map, title: 'Interactive Leaflet Command Map', desc: 'Geospatial monitoring with color-coded risk markers, active alerts, and click-to-inspect live weather & risk assessments.' },
    { icon: Siren, title: 'Emergency Response & Alerts', desc: 'Role-based incident dispatch, official NDMA/SDMA helplines (112, 1070, 108), and transparent multi-channel notification tracking.' },
  ]

  return (
    <div className="min-h-screen bg-[#060b19] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 glass-panel sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">AEGIS AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/map" className="text-sm text-slate-300 hover:text-white px-3 py-1.5">Live Map</Link>
            <Link to="/login" className="text-sm text-slate-300 hover:text-white px-3 py-1.5">Login</Link>
            <Link to="/register" className="text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl transition">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-3xl mx-auto space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs font-medium text-cyan-300">
            Intelligent Disaster Prediction & Emergency Response Platform
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-100 to-cyan-300 bg-clip-text text-transparent">
            Real-Time Environmental Intelligence & Disaster Command
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            AEGIS AI unifies live Open-Meteo weather telemetry, USGS seismic catalogs, Scikit-learn risk models,
            and emergency response coordination into a single transparent command center.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition"
            >
              Open Command Center <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/predict"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold transition"
            >
              Run AI Risk Assessment
            </Link>
          </div>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          {features.map((f, idx) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="glass-card rounded-2xl p-6 space-y-3"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-400">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  )
}
