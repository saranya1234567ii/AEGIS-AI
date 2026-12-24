import React, { useEffect, useState } from 'react'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import api from '../api/client'
import RiskBadge from '../components/RiskBadge'

export default function ReportsPage() {
  const [predictions, setPredictions] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/predictions?size=50')
      .then((r) => setPredictions(r.data?.content || []))
      .catch(() => setError('Sign in to view and export stored prediction reports.'))
  }, [])

  const downloadFile = async (type) => {
    try {
      const res = await api.get(`/analytics/reports/${type}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = type === 'pdf' ? 'aegis-disaster-report.pdf' : 'aegis-disaster-predictions.csv'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch {
      setError('Failed to export report. Ensure you are signed in.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-cyan-400" /> Reports & Data Export
          </h1>
          <p className="text-xs text-slate-400 mt-1">Export actual stored prediction records to PDF or CSV</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => downloadFile('csv')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV
          </button>
          <button
            onClick={() => downloadFile('pdf')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200">{error}</div>}

      <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">ID</th>
              <th className="py-2 pr-4">Location</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Risk Level</th>
              <th className="py-2 pr-4">Score</th>
              <th className="py-2 pr-4">Data Source</th>
              <th className="py-2">Predicted At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {predictions.map((p) => (
              <tr key={p.id} className="text-slate-300">
                <td className="py-2.5 pr-4 font-mono">#{p.id}</td>
                <td className="py-2.5 pr-4 font-medium text-white">{p.location?.name}</td>
                <td className="py-2.5 pr-4">{p.disasterCategory}</td>
                <td className="py-2.5 pr-4"><RiskBadge level={p.riskLevel} /></td>
                <td className="py-2.5 pr-4 font-mono">{Number(p.riskScore).toFixed(2)}</td>
                <td className="py-2.5 pr-4 text-slate-400 max-w-xs truncate">{p.dataSource}</td>
                <td className="py-2.5 text-slate-400">{new Date(p.predictedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
