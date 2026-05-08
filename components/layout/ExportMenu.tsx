'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'

export default function ExportMenu() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<'pdf' | 'pptx' | 'csv' | null>(null)

  const focalQuestion  = useStore((s) => s.focalQuestion)
  const drivingForces  = useStore((s) => s.drivingForces)
  const xAxis          = useStore((s) => s.xAxis)
  const yAxis          = useStore((s) => s.yAxis)
  const scenarios      = useStore((s) => s.scenarios)
  const earlyWarnings  = useStore((s) => s.earlyWarnings)

  const ready = xAxis && yAxis && scenarios.length > 0

  async function doExport(type: 'pdf' | 'pptx' | 'csv') {
    if (!xAxis || !yAxis) return
    setLoading(type)
    setOpen(false)
    try {
      const data = { focalQuestion, drivingForces, xAxis, yAxis, scenarios, earlyWarnings }
      if (type === 'pdf') {
        const { exportPDF } = await import('@/lib/export/pdf')
        await exportPDF(data)
      } else if (type === 'pptx') {
        const { exportPPTX } = await import('@/lib/export/pptx')
        await exportPPTX(data)
      } else {
        const { exportCSV } = await import('@/lib/export/csv')
        exportCSV(data)
      }
    } finally {
      setLoading(null)
    }
  }

  if (!ready) return null

  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)} disabled={!!loading}
        className="glass-btn font-medium px-4 py-2 rounded-xl text-sm cursor-pointer flex items-center gap-2 text-slate-700">
        {loading
          ? <span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin inline-block" />
          : <span>↓</span>}
        {loading ? `Exporting ${loading.toUpperCase()}…` : 'Export'}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 rounded-2xl z-20 w-44 overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.8)', boxShadow: '0 16px 40px rgba(0,0,0,0.12)' }}>
            <button onClick={() => doExport('pdf')}
              className="w-full text-left px-4 py-3 text-sm text-slate-700 flex items-center gap-2 cursor-pointer hover:bg-white/50 transition-colors border-b border-white/40">
              <span className="text-red-500">⬡</span> Export PDF
            </button>
            <button onClick={() => doExport('pptx')}
              className="w-full text-left px-4 py-3 text-sm text-slate-700 flex items-center gap-2 cursor-pointer hover:bg-white/50 transition-colors border-b border-white/40">
              <span className="text-orange-500">▦</span> Export PowerPoint
            </button>
            <button onClick={() => doExport('csv')}
              className="w-full text-left px-4 py-3 text-sm text-slate-700 flex items-center gap-2 cursor-pointer hover:bg-white/50 transition-colors">
              <span className="text-green-600">⊞</span> Export CSV
            </button>
          </div>
        </>
      )}
    </div>
  )
}
