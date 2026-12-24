import React, { useEffect, useState } from 'react'
import { BrainCircuit, Info, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api/client'
import { useToast } from '../context/ToastContext'
import RiskBadge from '../components/RiskBadge'
import CircularRiskMeter from '../components/CircularRiskMeter'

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

const IMPACT_SCORE = { LOW: 25, MODERATE: 55, HIGH: 85, VERY_HIGH: 95, CRITICAL: 100 }
const IMPACT_COLOR = { LOW: '#10b981', MODERATE: '#f59e0b', HIGH: '#f97316', VERY_HIGH: '#f43f5e', CRITICAL: '#ef4444' }

export default function DisasterPredictionPage() {
  const { addToast } = useToast()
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
    setError('')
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
      addToast(`${category} assessment complete: ${data.riskLevel}`, 'success')
    } catch (err) {
      const msg = err.response?.data?.error || 'Prediction failed. Please sign in and verify input ranges.'
      setError(msg)
      addToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  const parseJson = (str, fallback = []) => {
    try { return JSON.parse(str) } catch { return fallback }
  }

  const factors = result ? parseJson(result.contributingFactorsJson) : []
  const factorChartData = factors.map((f) => ({
    name: f.factor,
    impactScore: IMPACT_SCORE[f.impact] || 40,
    impact: f.impact,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-blue-500" /> AI Disaster Risk Workspace
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Scikit-learn classification models & USGS seismic catalog • Outputs are AI risk estimates, not official government warnings.
        </p>
      </div>

      {/* Category Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(CATEGORY_SCHEMAS).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition border ${
              category === c
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'surface-panel text-slate-600 dark:text-slate-300 hover:border-blue-500/40'
            }`}
          >
            {c.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <form onSubmit={handlePredict} className="lg:col-span-4 surface-panel rounded-xl p-6 space-y-4 h-fit">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Target Station / Region</label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}, {l.state}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {CATEGORY_SCHEMAS[category].map((field) => (
              <div key={field.key}>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">{field.label}</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={inputs[field.key] ?? ''}
                  onChange={(e) => setInputs({ ...inputs, [field.key]: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono"
                />
              </div>
            ))}
          </div>

          {category !== 'EARTHQUAKE' && (
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1 cursor-pointer">
              <input type="checkbox" checked={isDemo} onChange={(e) => setIsDemo(e.target.checked)} />
              Mark as Simulated / Scenario Input
            </label>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/40 text-xs text-red-700 dark:text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !locationId}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Telemetry...</> : 'Execute Risk Assessment'}
          </button>
        </form>

        {/* Results Workspace */}
        <div className="lg:col-span-8 surface-panel rounded-xl p-6">
          {loading ? (
            <div className="h-80 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
              <p className="text-sm font-medium">Running {category.replace('_', ' ')} Inference Pipeline...</p>
            </div>
          ) : !result ? (
            <div className="h-80 flex flex-col items-center justify-center text-center space-y-2 text-slate-500">
              <BrainCircuit className="w-12 h-12 opacity-40" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Ready for AI Risk Assessment</p>
              <p className="text-xs max-w-md">
                Configure environmental parameters on the left and execute the model to visualize the circular risk gauge, factor contributions, and preventive actions.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
                <div className="flex items-center gap-6">
                  <CircularRiskMeter score={result.riskScore} level={result.riskLevel} />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 uppercase">{result.disasterCategory}</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-medium">{result.location?.name}, {result.location?.state}</span>
                    </div>
                    <h2 className="text-xl font-bold">Classification: {result.riskLevel.replace('_', ' ')}</h2>
                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      <RiskBadge level={result.riskLevel} />
                      {result.simulated && (
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40">
                          Simulated / Scenario Input
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs min-w-[220px]">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Model</span>
                    <span className="font-semibold truncate block">{result.modelName}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Confidence</span>
                    <span className="font-semibold font-mono">
                      {result.confidenceScore != null ? `${(result.confidenceScore * 100).toFixed(1)}%` : 'Catalog / Index'}
                    </span>
                  </div>
                  <div className="col-span-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Timestamp</span>
                    <span className="font-mono">{new Date(result.predictedAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Factor Contribution Chart */}
              {factorChartData.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Factor Contribution Analysis</h3>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={factorChartData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                        <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={140} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                        <Bar dataKey="impactScore" radius={[0, 4, 4, 0]}>
                          {factorChartData.map((entry, idx) => (
                            <Cell key={idx} fill={IMPACT_COLOR[entry.impact] || '#3b82f6'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Factor Details & Preventive Actions */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Input Factor Breakdown</h3>
                  {factors.map((f, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold">{f.factor}: <span className="font-mono text-blue-600 dark:text-cyan-400">{f.value}</span></p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{f.description}</p>
                      </div>
                      <RiskBadge level={f.impact} />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recommended Preventive Actions</h3>
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                    {parseJson(result.preventiveActionsJson).map((act, i) => (
                      <div key={i} className="text-xs flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-500/30 text-[11px] text-blue-800 dark:text-blue-200 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
                <div>
                  <p className="font-semibold">Data Quality & Model Limitations</p>
                  <p className="mt-0.5 opacity-90">Source: {result.dataSource}. AI-generated risk estimates support preparedness planning and never replace official IMD, NDMA, or SDMA warnings.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
