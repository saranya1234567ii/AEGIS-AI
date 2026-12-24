import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, CloudRain, Droplets, Gauge, RefreshCw, Search, Thermometer, Wind } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

export default function LiveMonitoringPage() {
  const [searchParams] = useSearchParams()
  const [locations, setLocations] = useState([])
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [selectedLoc, setSelectedLoc] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadLocations = async (q = '') => {
    const { data } = await api.get('/locations', { params: q ? { query: q } : {} })
    setLocations(data || [])
    if (data?.length) fetchWeather(data[0])
  }

  useEffect(() => {
    const q = searchParams.get('q') || ''
    setQuery(q)
    loadLocations(q).catch(() => {})
  }, [searchParams])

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

  const forecastData = weather?.dailyForecast?.time
    ? weather.dailyForecast.time.map((t, idx) => ({
        date: t,
        maxTemp: weather.dailyForecast.temperature_2m_max?.[idx],
        minTemp: weather.dailyForecast.temperature_2m_min?.[idx],
        rainMm: weather.dailyForecast.precipitation_sum?.[idx],
      }))
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Live Environmental Monitoring</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time Open-Meteo telemetry & 5-day forecasts across South India
          </p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or state..."
            className="px-3.5 py-2 rounded-lg surface-panel text-xs"
          />
          <button type="submit" className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" /> Search
          </button>
        </form>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="surface-panel rounded-xl p-4 space-y-2 max-h-[580px] overflow-y-auto">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1 pb-1">Monitored Stations ({locations.length})</h2>
          {locations.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No matching stations found.</p>
          ) : (
            locations.map((loc) => (
              <button
                key={loc.id}
                onClick={() => fetchWeather(loc)}
                className={`w-full text-left p-3 rounded-lg border transition flex items-center justify-between ${
                  selectedLoc?.id === loc.id
                    ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-300 dark:border-blue-500/40'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-blue-500/30'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{loc.name}</p>
                  <p className="text-[11px] text-slate-500">{loc.state} • {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}</p>
                </div>
                <RiskBadge level={loc.baselineRiskLevel} />
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-2 surface-panel rounded-xl p-6 space-y-5">
          {loading ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">Fetching live Open-Meteo telemetry...</div>
          ) : !weather ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">Select a station to view live telemetry.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold">{weather.locationName}</h2>
                  <p className="text-xs text-slate-500">
                    {weather.weatherCondition || 'Telemetry'} • Source: {weather.source}
                  </p>
                </div>
                <button
                  onClick={() => selectedLoc && fetchWeather(selectedLoc)}
                  className="px-3 py-1.5 rounded-lg surface-card text-xs font-medium flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
              </div>

              {weather.connectionError && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/40 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{weather.connectionError}</span>
                </div>
              )}

              {weather.temperatureC != null && (
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="surface-card rounded-lg p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Thermometer className="w-4 h-4 text-orange-500" /> Temperature</div>
                    <p className="text-2xl font-bold font-mono mt-1">{weather.temperatureC} °C</p>
                  </div>
                  <div className="surface-card rounded-lg p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Droplets className="w-4 h-4 text-cyan-500" /> Humidity</div>
                    <p className="text-2xl font-bold font-mono mt-1">{weather.humidityPct}%</p>
                  </div>
                  <div className="surface-card rounded-lg p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Wind className="w-4 h-4 text-blue-500" /> Wind Speed</div>
                    <p className="text-2xl font-bold font-mono mt-1">{weather.windSpeedKmh} km/h</p>
                  </div>
                  <div className="surface-card rounded-lg p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Gauge className="w-4 h-4 text-purple-500" /> Pressure</div>
                    <p className="text-2xl font-bold font-mono mt-1">{weather.pressureHpa} hPa</p>
                  </div>
                  <div className="surface-card rounded-lg p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><CloudRain className="w-4 h-4 text-emerald-500" /> Rainfall</div>
                    <p className="text-2xl font-bold font-mono mt-1">{weather.rainfallMm} mm</p>
                  </div>
                  <div className="surface-card rounded-lg p-4">
                    <div className="text-xs text-slate-500">Observed At</div>
                    <p className="text-xs font-mono mt-2">{new Date(weather.observedAt).toLocaleString()}</p>
                  </div>
                </div>
              )}

              {forecastData.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">5-Day Temperature & Precipitation Forecast</h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={forecastData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                        <Area type="monotone" dataKey="maxTemp" stroke="#f97316" fill="#f97316" fillOpacity={0.15} name="Max Temp (°C)" />
                        <Area type="monotone" dataKey="rainMm" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.2} name="Rain (mm)" />
                      </AreaChart>
                    </ResponsiveContainer>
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
