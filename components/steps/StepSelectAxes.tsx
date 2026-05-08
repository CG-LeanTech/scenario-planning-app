'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import type { DrivingForce } from '@/lib/types'
import StepNav from '@/components/layout/StepNav'

function ScoreBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map((i) => (
        <div key={i} className="h-1.5 w-4 rounded-full"
          style={{ background: i <= Math.round(value) ? color : 'rgba(0,0,0,0.1)' }} />
      ))}
    </div>
  )
}

export default function StepSelectAxes() {
  const drivingForces = useStore((s) => s.drivingForces)
  const xAxis         = useStore((s) => s.xAxis)
  const yAxis         = useStore((s) => s.yAxis)
  const setXAxis      = useStore((s) => s.setXAxis)
  const setYAxis      = useStore((s) => s.setYAxis)
  const initScenarios = useStore((s) => s.initScenarios)
  const setCurrentStep = useStore((s) => s.setCurrentStep)

  const sorted = [...drivingForces].sort((a, b) => (b.uncertainty + b.impact) - (a.uncertainty + a.impact))

  // Validate that persisted axis forces still exist in the current force list
  const ids = new Set(drivingForces.map((f) => f.id))
  const validXId = xAxis?.force.id && ids.has(xAxis.force.id) ? xAxis.force.id : ''
  const validYId = yAxis?.force.id && ids.has(yAxis.force.id) ? yAxis.force.id : ''

  const [xId, setXId] = useState<string>(validXId)
  const [yId, setYId] = useState<string>(validYId)
  const [xPos, setXPos] = useState(validXId ? (xAxis?.positivePole ?? '') : '')
  const [xNeg, setXNeg] = useState(validXId ? (xAxis?.negativePole ?? '') : '')
  const [yPos, setYPos] = useState(validYId ? (yAxis?.positivePole ?? '') : '')
  const [yNeg, setYNeg] = useState(validYId ? (yAxis?.negativePole ?? '') : '')

  useEffect(() => {
    if (sorted.length >= 2 && !xId && !yId) {
      setXId(sorted[0].id)
      setYId(sorted[1].id)
    }
  }, [])

  function handleSelect(id: string) {
    if (xId === id) { setXId(''); return }
    if (yId === id) { setYId(''); return }
    if (!xId) { setXId(id); return }
    if (!yId) { setYId(id); return }
    setXId(id)
  }

  function getRole(f: DrivingForce) {
    if (f.id === xId) return 'x'
    if (f.id === yId) return 'y'
    return null
  }

  const xForce    = drivingForces.find((f) => f.id === xId)
  const yForce    = drivingForces.find((f) => f.id === yId)
  const canContinue = !!(xId && yId && xPos.trim() && xNeg.trim() && yPos.trim() && yNeg.trim())

  function proceed() {
    if (!xForce || !yForce) return
    setXAxis({ force: xForce, positivePole: xPos, negativePole: xNeg })
    setYAxis({ force: yForce, positivePole: yPos, negativePole: yNeg })
    initScenarios()
    setCurrentStep(5)
  }

  const AXES = [
    { id: 'x', force: xForce, pos: xPos, neg: xNeg, setPos: setXPos, setNeg: setXNeg,
      color: '#2563EB', bg: 'rgba(37,99,235,0.08)', border: 'rgba(37,99,235,0.2)',
      posPlaceholder: 'e.g. Strong adoption', negPlaceholder: 'e.g. Rejection / stagnation' },
    { id: 'y', force: yForce, pos: yPos, neg: yNeg, setPos: setYPos, setNeg: setYNeg,
      color: '#7C3AED', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.2)',
      posPlaceholder: 'e.g. Global cooperation', negPlaceholder: 'e.g. Fragmentation' },
  ]

  return (
    /* Wider container to allow two columns */
    <div className="max-w-5xl mx-auto space-y-5">
      <StepNav
        onBack={() => setCurrentStep(3)}
        onNext={proceed}
        nextLabel="Generate Scenarios"
        nextDisabled={!canContinue}
      />

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-gray-900">Choose the 2 Key Axes</h2>
        <p className="text-slate-500">Select the 2 most uncertain forces. They will form the axes of your 2×2 matrix.</p>
      </div>

      {/* Two-column layout: force list | sticky pole editor */}
      <div className="flex gap-5 items-start">

        {/* ── Left: force list ── */}
        <div className="flex-1 min-w-0 space-y-2">
          <p className="text-sm font-semibold text-slate-600 px-1">Forces ranked by score (uncertainty + impact)</p>
          {sorted.map((f) => {
            const role = getRole(f)
            return (
              <button key={f.id} onClick={() => handleSelect(f.id)}
                className="w-full text-left rounded-2xl p-3.5 cursor-pointer transition-all duration-200"
                style={
                  role === 'x'
                    ? { background: 'rgba(37,99,235,0.12)', border: '2px solid rgba(37,99,235,0.4)', backdropFilter: 'blur(8px)' }
                    : role === 'y'
                    ? { background: 'rgba(124,58,237,0.12)', border: '2px solid rgba(124,58,237,0.4)', backdropFilter: 'blur(8px)' }
                    : { background: 'rgba(255,255,255,0.55)', border: '1.5px solid rgba(148,163,184,0.35)', backdropFilter: 'blur(8px)' }
                }>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={
                        role === 'x'
                          ? { background: 'rgba(37,99,235,0.85)', color: 'white', boxShadow: '0 2px 8px rgba(37,99,235,0.3)' }
                          : role === 'y'
                          ? { background: 'rgba(124,58,237,0.85)', color: 'white', boxShadow: '0 2px 8px rgba(124,58,237,0.3)' }
                          : { background: 'transparent', border: '2px solid rgba(148,163,184,0.4)' }
                      }>
                      {role === 'x' ? 'X' : role === 'y' ? 'Y' : ''}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-slate-900">{f.name}</div>
                      {f.description && <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{f.description}</div>}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3 space-y-1">
                    <div className="text-xs text-slate-400 mb-0.5">Uncertainty</div>
                    <ScoreBar value={f.uncertainty} color={role === 'x' ? '#2563EB' : role === 'y' ? '#7C3AED' : '#94a3b8'} />
                    <div className="text-xs text-slate-400 mt-1 mb-0.5">Impact</div>
                    <ScoreBar value={f.impact} color={role === 'x' ? '#2563EB' : role === 'y' ? '#7C3AED' : '#94a3b8'} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* ── Right: sticky pole editor ── */}
        <div className="w-80 shrink-0 sticky top-6 space-y-3">
          <p className="text-sm font-semibold text-slate-600 px-1">Name the poles of each axis</p>

          {AXES.map((axis) => (
            <div key={axis.id} className="glass-card p-4 space-y-3 transition-all duration-300"
              style={{ background: axis.bg, borderColor: axis.border,
                opacity: axis.force ? 1 : 0.4,
                filter: axis.force ? 'none' : 'grayscale(0.3)' }}>

              {axis.force ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: axis.color }}>
                      {axis.id.toUpperCase()}
                    </span>
                    <span className="font-semibold text-sm" style={{ color: axis.color }}>{axis.force.name}</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs font-medium block mb-1" style={{ color: axis.color }}>
                        Positive pole {axis.id === 'x' ? '(→)' : '(↑)'}
                      </label>
                      <input value={axis.pos} onChange={(e) => axis.setPos(e.target.value)}
                        placeholder={axis.posPlaceholder}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1" style={{ color: axis.color }}>
                        Negative pole {axis.id === 'x' ? '(←)' : '(↓)'}
                      </label>
                      <input value={axis.neg} onChange={(e) => axis.setNeg(e.target.value)}
                        placeholder={axis.negPlaceholder}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 py-1">
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: axis.color, opacity: 0.5 }}>
                    {axis.id.toUpperCase()}
                  </span>
                  <span className="text-sm text-slate-400 italic">
                    Select a force for the {axis.id.toUpperCase()} axis
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* Live preview mini-matrix */}
          {(xForce || yForce) && (
            <div className="glass-card p-3 space-y-2" style={{ background: 'rgba(255,255,255,0.4)' }}>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Preview</p>
              <div className="grid grid-cols-2 gap-1 text-center" style={{ fontSize: 10 }}>
                {/* Top row */}
                <div className="rounded-lg py-2 px-1" style={{ background: 'rgba(124,58,237,0.1)', color: '#7C3AED' }}>
                  <div className="font-bold">{yPos || (yForce ? '↑ …' : '—')}</div>
                  <div className="opacity-60">{xNeg || (xForce ? '← …' : '')}</div>
                </div>
                <div className="rounded-lg py-2 px-1" style={{ background: 'rgba(37,99,235,0.1)', color: '#2563EB' }}>
                  <div className="font-bold">{yPos || (yForce ? '↑ …' : '—')}</div>
                  <div className="opacity-60">{xPos || (xForce ? '→ …' : '')}</div>
                </div>
                {/* Bottom row */}
                <div className="rounded-lg py-2 px-1" style={{ background: 'rgba(100,116,139,0.08)', color: '#64748b' }}>
                  <div className="font-bold">{yNeg || (yForce ? '↓ …' : '—')}</div>
                  <div className="opacity-60">{xNeg || (xForce ? '← …' : '')}</div>
                </div>
                <div className="rounded-lg py-2 px-1" style={{ background: 'rgba(217,119,6,0.08)', color: '#D97706' }}>
                  <div className="font-bold">{yNeg || (yForce ? '↓ …' : '—')}</div>
                  <div className="opacity-60">{xPos || (xForce ? '→ …' : '')}</div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
