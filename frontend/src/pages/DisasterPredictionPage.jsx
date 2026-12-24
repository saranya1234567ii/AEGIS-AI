import React, { useEffect, useState } from 'react'
import { BrainCircuit, Info, ShieldCheck } from 'lucide-react'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

const CATEGORY_SCHEMAS = {
  FLOOD: [
    { key: 'rainfall_mm', label: '24h Rainfall (mm)', default: 140 },
    { key: 'river_water_level_m', label: 'River Water Level (m)', default: 7.5 },
    { key: 'soil_moisture_pct', label: 'Soil Moisture (%)', default: 78 },
    { key: 'temperature_c', label: 'Temperature (°C)', default: 28 },
    { key: 'humidity_pct', label: 'Humidity (%)', default: 88 },
    { key: 'historical_flood_count', label: 'Historical Flood Count', default: 3 },
  ],
  CYCLONE: [
    { key: 'wind_speed_kmh', label: 'Wind Speed (km/h)', default: 115 },
    { key: 'atmospheric_pressure_hpa', label: 'Atmospheric Pressure (hPa)', default: 978 },
    { key: 'rainfall_mm', label: 'Rainfall (mm)', default: 160 },
    { key: 'humidity_pct', label: 'Humidity (%)', default: 90 },
    { key: 'historical_cyclone_count', label: 'Historical Cyclone Count', default: 2 },
  ],
  LANDSLIDE: [
    { key: 'rainfall_intensity_mm_hr', label: 'Rainfall Intensity (mm/hr)', default: 38 },
    { key: 'soil_moisture_pct', label: 'Soil Moisture (%)', default: 84 },
    { key: 'terrain_slope_deg', label: 'Terrain Slope (°)', default: 36 },
    { key: 'geological_instability_index', label: 'Geological Instability (0-1)', default: 0.72 },
  ],
  HEATWAVE: [
    { key: 'temperature_c', label: 'Current Temperature (°C)', default: 43.5 },
    { key: 'humidity_pct', label: 'Humidity (%)', default: 32 },
    { key: 'historical_avg_temp_c', label: 'Historical Avg Temp (°C)', default: 36.5 },
    { key: 'wind_speed_kmh', label: 'Wind Speed (km/h)', default: 10 },
  ],
  DROUGHT: [
    { key: 'rainfall_deficit_pct', label: 'Rainfall Deficit (%)', default: 58 },
    { key: 'temperature_c', label: 'Temperature (°C)', default: 37 },
    { key: 'soil_moisture_pct', label: 'Soil Moisture (%)', default: 16 },
    { key: 'historical_rainfall_mm', label: 'Historical Rainfall (mm)', default: 620 },
  ],
  WILDFIRE: [
    { key: 'temperature_c', label: 'Temperature (°C)', default: 39 },
    { key: 'humidity_pct', label: 'Humidity (%)', default: 18 },
    { key: 'wind_speed_kmh', label: 'Wind Speed (km/h)', default: 35 },
    { key: 'vegetation_dryness_index', label: 'Vegetation Dryness (0-1)', default: 0.82 },
  ],
  EXTREME_RAINFALL: [
    { key: 'rainfall_mm', label: '24h Rainfall (mm)', default: 185 },
    { key: 'humidity_pct', label: 'Humidity (%)', default: 94 },
    { key: 'atmospheric_pressure_hpa', label: 'Pressure (hPa)', default: 996 },
    { key: 'wind_speed_kmh', label: 'Wind Speed (km/h)', default: 48 },
  ],
  EARTHQUAKE: [
    { key: 'radius_km', label: 'USGS Search Radius (km)', default: 300 },
    { key: 'days_lookback', label: 'Catalog Lookback (days)', default: 90 },
  ],
}

export default function DisasterPredictionPage() {
  const [locations, setLocations] = useState([])
  const [locationId, setLocationId] = useState('')
  const [category, setCategory] = useState('FLOOD')
  const [inputs, setInputs] = useState({})
  const [isDemo, setIsDemo] = useState(true)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/locations').then((r) => {
      setLocations(r.data || [])
      if (r.data?.length) setLocationId(String(r.data[0].id))
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const defaults = {}
    CATEGORY_SCHEMAS[category].forEach((f) => { defaults[f.key] = f.default })
    setInputs(defaults)
    setResult(null)
  }, [category])

  const handlePredict = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payloadInputs = { ...inputs }
      if (category !== 'EARTHQUAKE') payloadInputs.is_demo_input = isDemo
      const { data } = await api.post('/predictions', {
        locationId: Number(locationId),
        category,
        inputs: payloadInputs,
      })
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed. Please sign in and verify inputs.')
    } finally {
      setLoading(false)
    }
  }

  const parseJson = (str, fallback = []) => {
    try { return JSON.parse(str) } catch { return fallback }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-cyan-400" /> AI Disaster Risk Prediction Engine
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Scikit-learn models & USGS seismic catalog • Outputs are AI-generated risk estimates, not official government warnings.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <form onSubmit={handlePredict} className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Location</label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}, {l.state}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Disaster Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            >
              {Object.keys(CATEGORY_SCHEMAS).map((c) => (
                <option key={c} value={c}>{c.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3 pt-1">
            {CATEGORY_SCHEMAS[category].map((field) => (
              <div key={field.key}>
                <label className="block text-xs text-slate-400 mb-1">{field.label}</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={inputs[field.key] ?? ''}
                  onChange={(e) => setInputs({ ...inputs, [field.key]: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono"
                />
              </div>
            ))}
          </div>

          {category !== 'EARTHQUAKE' && (
            <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
              <input type="checkbox" checked={isDemo} onChange={(e) => setIsDemo(e.target.checked)} />
              Mark inputs as Simulated / Scenario Input
            </label>
          )}

          {error && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">{error}</div>}

          <button
            type="submit"
            disabled={loading || !locationId}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition"
          >
            {loading ? 'Running AI Model...' : 'Generate Risk Assessment'}
          </button>
        </form>

        <div className="lg:col-span-3 glass-panel rounded-2xl p-6">
          {!result ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-400 space-y-2">
              <BrainCircuit className="w-12 h-12 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">Ready for AI Risk Assessment</p>
              <p className="text-xs max-w-sm">Select a monitored region, adjust environmental parameters, and run the model to view risk score, contributing factors, and preventive actions.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs text-cyan-400 font-semibold">{result.disasterCategory} • {result.location?.name}</span>
                  <h2 className="text-xl font-bold text-white mt-0.5">Risk Score: {(result.riskScore * 100).toFixed(1)}%</h2>
                </div>
                <div className="flex items-center gap-2">
                  {result.simulated && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      Simulated / Scenario
                    </span>
                  )}
                  <RiskBadge level={result.riskLevel} />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-400 block">Model</span>
                  <span className="text-white font-semibold">{result.modelName}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-400 block">Confidence</span>
                  <span className="text-white font-semibold">
                    {result.confidenceScore != null ? `${(result.confidenceScore * 100).toFixed(1)}%` : 'Catalog / Index'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-400 block">Timestamp</span>
                  <span className="text-white font-semibold">{new Date(result.predictedAt).toLocaleTimeString()}</span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Contributing Factors</h3>
                <div className="space-y-2">
                  {parseJson(result.contributingFactorsJson).map((f, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-white">{f.factor}: <span className="text-cyan-300 font-mono">{f.value}</span></p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{f.description}</p>
                      </div>
                      <RiskBadge level={f.impact} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Recommended Preventive Actions</h3>
                <ul className="space-y-1.5">
                  {parseJson(result.preventiveActionsJson).map((act, i) => (
                    <li key={i} className="text-xs text-slate-200 flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 text-[11px] text-blue-200 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-400" />
                <span>Source: {result.dataSource}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
