import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

const RISK_COLORS = {
  LOW: '#10b981',
  MODERATE: '#f59e0b',
  HIGH: '#f97316',
  VERY_HIGH: '#f43f5e',
  CRITICAL: '#ef4444',
}

export default function DisasterMapPage() {
  const [locations, setLocations] = useState([])
  const [alerts, setAlerts] = useState([])
  const [riskFilter, setRiskFilter] = useState('ALL')
  const [selectedWeather, setSelectedWeather] = useState(null)

  useEffect(() => {
    api.get('/locations').then((r) => setLocations(r.data || [])).catch(() => {})
    api.get('/alerts/active').then((r) => setAlerts(r.data || [])).catch(() => {})
  }, [])

  const inspectLocation = async (loc) => {
    try {
      const { data } = await api.get(`/weather/location/${loc.id}`)
      setSelectedWeather(data)
    } catch {
      setSelectedWeather({ locationName: loc.name, connectionError: 'Weather unavailable' })
    }
  }

  const filtered = locations.filter((l) => riskFilter === 'ALL' || l.baselineRiskLevel === riskFilter)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Interactive Geospatial Disaster Map</h1>
          <p className="text-xs text-slate-400">Click any monitored station marker to inspect live Open-Meteo weather & hazard profile</p>
        </div>
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="ALL">All Risk Levels</option>
          <option value="LOW">LOW</option>
          <option value="MODERATE">MODERATE</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 h-[560px] rounded-2xl overflow-hidden border border-slate-800">
          <MapContainer center={[12.5, 78.5]} zoom={6} className="h-full w-full">
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {filtered.map((loc) => (
              <CircleMarker
                key={loc.id}
                center={[loc.latitude, loc.longitude]}
                radius={10}
                pathOptions={{
                  color: RISK_COLORS[loc.baselineRiskLevel] || '#3b82f6',
                  fillColor: RISK_COLORS[loc.baselineRiskLevel] || '#3b82f6',
                  fillOpacity: 0.65,
                }}
                eventHandlers={{ click: () => inspectLocation(loc) }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-sm">{loc.name}, {loc.state}</p>
                    <p>Baseline Risk: <strong>{loc.baselineRiskLevel}</strong></p>
                    <p>Prone to: {loc.disasterProneCategories}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-4">
          <h2 className="text-sm font-semibold text-white">Selected Station Telemetry</h2>
          {selectedWeather ? (
            <div className="space-y-2 text-xs">
              <p className="text-base font-bold text-cyan-300">{selectedWeather.locationName}</p>
              {selectedWeather.connectionError ? (
                <p className="text-amber-300">{selectedWeather.connectionError}</p>
              ) : (
                <>
                  <p>Condition: <span className="text-white">{selectedWeather.weatherCondition}</span></p>
                  <p>Temp: <span className="text-white font-mono">{selectedWeather.temperatureC} °C</span></p>
                  <p>Humidity: <span className="text-white font-mono">{selectedWeather.humidityPct}%</span></p>
                  <p>Wind: <span className="text-white font-mono">{selectedWeather.windSpeedKmh} km/h</span></p>
                  <p>Rain: <span className="text-white font-mono">{selectedWeather.rainfallMm} mm</span></p>
                </>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Click any marker on the map to load live weather telemetry.</p>
          )}

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <h3 className="text-xs font-semibold text-slate-300">Active Regional Alerts ({alerts.length})</h3>
            {alerts.slice(0, 4).map((a) => (
              <div key={a.id} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between items-center gap-1">
                  <span className="font-semibold text-white truncate">{a.location?.name}</span>
                  <RiskBadge level={a.severity} />
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">{a.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
