import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { Layers, Maximize2, Minimize2, Search } from 'lucide-react'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

const RISK_COLORS = {
  LOW: '#10b981',
  MODERATE: '#f59e0b',
  HIGH: '#f97316',
  VERY_HIGH: '#f43f5e',
  CRITICAL: '#ef4444',
}

const CARTO_KEY = import.meta.env.VITE_CARTO_API_KEY

const MAP_LAYERS = {
  dark: {
    label: 'Dark Intelligence',
    url: CARTO_KEY
      ? `https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
      : 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
  voyager: {
    label: 'CARTO Voyager',
    url: CARTO_KEY
      ? `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${CARTO_KEY}`
      : 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
  light: {
    label: 'Light Clean',
    url: CARTO_KEY
      ? `https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
      : 'https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
  topo: {
    label: 'Topographic',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap',
  },
}

export default function DisasterMapPage() {
  const [locations, setLocations] = useState([])
  const [alerts, setAlerts] = useState([])
  const [riskFilter, setRiskFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [layer, setLayer] = useState('dark')
  const [fullscreen, setFullscreen] = useState(false)
  const [selectedWeather, setSelectedWeather] = useState(null)

  useEffect(() => {
    api.get('/locations').then((r) => setLocations(r.data || [])).catch(() => {})
    api.get('/alerts/active').then((r) => setAlerts(r.data || [])).catch(() => {})
  }, [])

  const inspectLocation = async (loc) => {
    try {
      const { data } = await api.get(`/weather/location/${loc.id}`)
      setSelectedWeather({ ...data, loc })
    } catch {
      setSelectedWeather({ locationName: loc.name, connectionError: 'Live weather unavailable', loc })
    }
  }

  const filtered = locations.filter((l) => {
    const matchesRisk = riskFilter === 'ALL' || l.baselineRiskLevel === riskFilter
    const q = search.trim().toLowerCase()
    const matchesSearch = !q || l.name.toLowerCase().includes(q) || l.state.toLowerCase().includes(q)
    return matchesRisk && matchesSearch
  })

  return (
    <div className={fullscreen ? 'fixed inset-0 z-50 bg-slate-50 dark:bg-[#110b22] p-4 flex flex-col gap-3' : 'space-y-4'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Geospatial Disaster Intelligence Map</h1>
          <p className="text-xs text-slate-500 dark:text-[#b8aed2]">
            Monitored stations & active regional alerts • Click any marker for live Open-Meteo telemetry
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter location..."
              className="pl-8 pr-3 py-1.5 rounded-lg surface-panel text-xs w-40"
            />
          </div>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg surface-panel text-xs"
          >
            <option value="ALL">All Risk Tiers</option>
            {['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH', 'CRITICAL'].map((r) => (
              <option key={r} value={r}>{r.replace('_', ' ')}</option>
            ))}
          </select>
          <div className="flex items-center gap-1 surface-panel rounded-lg px-2 py-1 text-xs">
            <Layers className="w-3.5 h-3.5 text-amber-500 dark:text-[#facc15]" />
            <select value={layer} onChange={(e) => setLayer(e.target.value)} className="bg-transparent focus:outline-none text-xs">
              {Object.entries(MAP_LAYERS).map(([k, v]) => (
                <option key={k} value={k} className="bg-[#1c1336] text-white">{v.label}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setFullscreen(!fullscreen)}
            className="p-2 rounded-lg surface-panel hover:border-[#facc15]/50 text-xs flex items-center gap-1.5"
            title={fullscreen ? 'Exit full-screen' : 'Full-screen map'}
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className={`grid lg:grid-cols-4 gap-4 ${fullscreen ? 'flex-1 min-h-0' : ''}`}>
        <div className={`lg:col-span-3 rounded-xl overflow-hidden border border-slate-200 dark:border-[#362761] relative ${fullscreen ? 'h-full' : 'h-[560px]'}`}>
          <MapContainer center={[12.5, 78.5]} zoom={6} className="h-full w-full">
            <TileLayer
              key={layer}
              attribution={MAP_LAYERS[layer].attribution}
              url={MAP_LAYERS[layer].url}
            />
            {filtered.map((loc) => (
              <CircleMarker
                key={loc.id}
                center={[loc.latitude, loc.longitude]}
                radius={9}
                pathOptions={{
                  color: RISK_COLORS[loc.baselineRiskLevel] || '#facc15',
                  fillColor: RISK_COLORS[loc.baselineRiskLevel] || '#facc15',
                  fillOpacity: 0.72,
                  weight: 2,
                }}
                eventHandlers={{ click: () => inspectLocation(loc) }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-sm">{loc.name}, {loc.state}</p>
                    <p>Baseline Risk: <strong>{loc.baselineRiskLevel}</strong></p>
                    <p>Hazards: {loc.disasterProneCategories}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            {alerts.filter((a) => a.location?.latitude && a.location?.longitude).map((a) => (
              <CircleMarker
                key={`alert-${a.id}`}
                center={[a.location.latitude, a.location.longitude]}
                radius={16}
                pathOptions={{
                  color: '#ef4444',
                  fillColor: '#ef4444',
                  fillOpacity: 0.15,
                  dashArray: '4 4',
                }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-red-600">ACTIVE ALERT: {a.severity}</p>
                    <p className="font-semibold">{a.title}</p>
                    <p>{a.location.name}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>

          <div className="absolute bottom-3 left-3 z-[400] surface-panel rounded-lg px-3 py-2 text-[11px] flex flex-wrap gap-3 shadow-lg">
            {Object.entries(RISK_COLORS).map(([lvl, col]) => (
              <span key={lvl} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col }} />
                {lvl.replace('_', ' ')}
              </span>
            ))}
          </div>
        </div>

        <div className="surface-panel rounded-xl p-4 space-y-4 overflow-y-auto">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#b8aed2]">Station Detail Panel</h2>
          {selectedWeather ? (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <p className="text-base font-bold text-amber-600 dark:text-[#facc15]">{selectedWeather.locationName}</p>
                {selectedWeather.loc && <RiskBadge level={selectedWeather.loc.baselineRiskLevel} />}
              </div>
              {selectedWeather.connectionError ? (
                <p className="text-amber-500">{selectedWeather.connectionError}</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Temp</span>
                    <span className="font-mono font-bold">{selectedWeather.temperatureC} °C</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Humidity</span>
                    <span className="font-mono font-bold">{selectedWeather.humidityPct}%</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Wind</span>
                    <span className="font-mono font-bold">{selectedWeather.windSpeedKmh} km/h</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761]">
                    <span className="text-slate-500 dark:text-[#b8aed2] block">Rainfall</span>
                    <span className="font-mono font-bold">{selectedWeather.rainfallMm} mm</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-[#b8aed2]">Click any station marker on the map to inspect live Open-Meteo telemetry.</p>
          )}

          <div className="border-t border-slate-200 dark:border-[#362761] pt-3 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#b8aed2]">Active Alerts ({alerts.length})</h3>
            {alerts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-[#b8aed2]">No active alerts.</p>
            ) : (
              alerts.slice(0, 5).map((a) => (
                <div key={a.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761] text-xs space-y-1">
                  <div className="flex justify-between items-center gap-1">
                    <span className="font-semibold truncate">{a.location?.name}</span>
                    <RiskBadge level={a.severity} />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-[#b8aed2] line-clamp-2">{a.title}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
