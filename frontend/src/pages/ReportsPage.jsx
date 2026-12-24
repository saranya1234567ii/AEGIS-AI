import React, { useEffect, useState } from 'react'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import api from '../api/client'
import { useToast } from '../context/ToastContext'
import RiskBadge from '../components/RiskBadge'

export default function ReportsPage() {
  const { addToast } = useToast()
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
      addToast(`${type.toUpperCase()} report downloaded`, 'success')
    } catch {
      addToast('Failed to export report. Sign in required.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-500" /> Reports & Audit Export
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Export actual stored prediction records to PDF or CSV</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => downloadFile('csv')}
            className="px-4 py-2 rounded-lg surface-panel hover:border-emerald-500/40 text-xs font-semibold flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Export CSV
          </button>
          <button
            onClick={() => downloadFile('pdf')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/40 text-xs text-amber-800 dark:text-amber-200">{error}</div>}

      <div className="surface-panel rounded-xl p-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-800">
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
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
            {predictions.map((p) => (
              <tr key={p.id}>
                <td className="py-2.5 pr-4 font-mono">#{p.id}</td>
                <td className="py-2.5 pr-4 font-medium">{p.location?.name}</td>
                <td className="py-2.5 pr-4">{p.disasterCategory}</td>
                <td className="py-2.5 pr-4"><RiskBadge level={p.riskLevel} /></td>
                <td className="py-2.5 pr-4 font-mono">{Number(p.riskScore).toFixed(2)}</td>
                <td className="py-2.5 pr-4 text-slate-500 max-w-xs truncate">{p.dataSource}</td>
                <td className="py-2.5 text-slate-500">{new Date(p.predictedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
