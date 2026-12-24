import React, { useEffect, useState } from 'react'
import { AlertTriangle, CloudRain, Droplets, Gauge, RefreshCw, Search, Thermometer, Wind } from 'lucide-react'
import api from '../api/client'

export default function LiveMonitoringPage() {
  const [locations, setLocations] = useState([])
  const [query, setQuery] = useState('')
  const [selectedLoc, setSelectedLoc] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadLocations = async (q = '') => {
    const { data } = await api.get('/locations', { params: q ? { query: q } : {} })
    setLocations(data || [])
    if (!selectedLoc && data?.length) {
      fetchWeather(data[0])
    }
  }

  useEffect(() => {
    loadLocations()
  }, [])

  const fetchWeather = async (loc) => {
    setSelectedLoc(loc)
    setLoading(true)
    try {
      const { data } = await api.get(`/weather/location/${loc.id}`)
      setWeather(data)
    } catch {
      setWeather({ connectionError: 'Backend weather service unreachable', isStale: true })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    loadLocations(query)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Environmental & Weather Monitoring</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time Open-Meteo telemetry across Tamil Nadu, Kerala, Karnataka & Andhra Pradesh</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or state..."
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <button type="submit" className="px-3.5 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" /> Search
          </button>
        </form>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-panel rounded-2xl p-4 space-y-2 max-h-[540px] overflow-y-auto">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-1">Monitored Stations</h2>
          {locations.map((loc) => (
            <button
              key={loc.id}
              onClick={() => fetchWeather(loc)}
              className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                selectedLoc?.id === loc.id
                  ? 'bg-blue-600/20 border-blue-500/40 text-white'
                  : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">{loc.name}</p>
                <p className="text-[11px] text-slate-400">{loc.state} • {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}</p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300">{loc.baselineRiskLevel}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-5">
          {loading ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">Fetching live Open-Meteo telemetry...</div>
          ) : !weather ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">Select a station to view live weather.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">{weather.locationName}</h2>
                  <p className="text-xs text-slate-400">
                    {weather.weatherCondition || 'Telemetry'} • Source: {weather.source}
                  </p>
                </div>
                <button
                  onClick={() => selectedLoc && fetchWeather(selectedLoc)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
              </div>

              {weather.connectionError && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{weather.connectionError}</span>
                </div>
              )}

              {weather.temperatureC != null && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400"><Thermometer className="w-4 h-4 text-orange-400" /> Temperature</div>
                    <p className="text-2xl font-bold text-white mt-1">{weather.temperatureC} °C</p>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400"><Droplets className="w-4 h-4 text-cyan-400" /> Humidity</div>
                    <p className="text-2xl font-bold text-white mt-1">{weather.humidityPct}%</p>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400"><Wind className="w-4 h-4 text-blue-400" /> Wind Speed</div>
                    <p className="text-2xl font-bold text-white mt-1">{weather.windSpeedKmh} km/h</p>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400"><Gauge className="w-4 h-4 text-purple-400" /> Pressure</div>
                    <p className="text-2xl font-bold text-white mt-1">{weather.pressureHpa} hPa</p>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400"><CloudRain className="w-4 h-4 text-emerald-400" /> Rainfall</div>
                    <p className="text-2xl font-bold text-white mt-1">{weather.rainfallMm} mm</p>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <div className="text-xs text-slate-400">Observed At</div>
                    <p className="text-xs font-mono text-slate-200 mt-2">{new Date(weather.observedAt).toLocaleString()}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
