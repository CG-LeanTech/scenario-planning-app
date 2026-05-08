'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { useStore } from '@/lib/store'
import StepNav from '@/components/layout/StepNav'

const W = 520
const H = 380
const PAD = 48

function toPixel(val: number, dimension: 'x' | 'y') {
  const range = dimension === 'x' ? W - PAD * 2 : H - PAD * 2
  return PAD + ((val - 1) / 4) * range
}

function toValue(px: number, dimension: 'x' | 'y') {
  const range = dimension === 'x' ? W - PAD * 2 : H - PAD * 2
  const raw = ((px - PAD) / range) * 4 + 1
  return Math.max(1, Math.min(5, Math.round(raw * 2) / 2))
}

function getColor(impact: number, uncertainty: number) {
  const score = (impact + uncertainty) / 2
  if (score >= 4.5) return { fill: 'rgba(124,58,237,0.85)', stroke: 'rgba(124,58,237,0.4)' }
  if (score >= 3.5) return { fill: 'rgba(37,99,235,0.85)',  stroke: 'rgba(37,99,235,0.4)' }
  if (score >= 2.5) return { fill: 'rgba(5,150,105,0.8)',   stroke: 'rgba(5,150,105,0.35)' }
  return           { fill: 'rgba(148,163,184,0.8)',          stroke: 'rgba(148,163,184,0.35)' }
}

function ratingLabel(val: number, type: 'impact' | 'uncertainty') {
  if (type === 'impact')      return ['', 'Very low', 'Low', 'Moderate', 'High', 'Very high'][Math.round(val)] ?? ''
  return ['', 'Very certain', 'Certain', 'Moderate', 'Uncertain', 'Very uncertain'][Math.round(val)] ?? ''
}

// Grip dots icon rendered inside SVG circle
function GripDots({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      {([-1.8, 1.8] as number[]).flatMap((dx) =>
        ([-2.6, 0, 2.6] as number[]).map((dy) => (
          <circle key={`${dx}-${dy}`} cx={cx + dx} cy={cy + dy} r={0.85}
            fill="rgba(255,255,255,0.75)" style={{ pointerEvents: 'none' }} />
        ))
      )}
    </>
  )
}

export default function StepEvaluation() {
  const drivingForces    = useStore((s) => s.drivingForces)
  const evaluationMode   = useStore((s) => s.evaluationMode)
  const setEvaluationMode = useStore((s) => s.setEvaluationMode)
  const updateDrivingForce = useStore((s) => s.updateDrivingForce)
  const setCurrentStep   = useStore((s) => s.setCurrentStep)

  const svgRef   = useRef<SVGSVGElement>(null)
  const [dragging, setDragging]     = useState<string | null>(null)
  const [hasDragged, setHasDragged] = useState(false)

  // Spread forces evenly on mount if they're all stacked at the same position
  useEffect(() => {
    if (drivingForces.length <= 1) return
    const first = drivingForces[0]
    const allSame = drivingForces.every(
      (f) => f.uncertainty === first.uncertainty && f.impact === first.impact
    )
    if (allSame) {
      const n = drivingForces.length
      drivingForces.forEach((f, i) => {
        // Stagger impact from 1.5 → 4.5, keep uncertainty at 3
        const impact = n === 1 ? 3 : 1.5 + (i / (n - 1)) * 3
        updateDrivingForce(f.id, { uncertainty: 3, impact: Math.round(impact * 2) / 2 })
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) * (W / rect.width)
    const py = (e.clientY - rect.top)  * (H / rect.height)
    updateDrivingForce(dragging, {
      uncertainty: toValue(px, 'x'),
      impact:      toValue(H - py, 'y'),
    })
  }, [dragging, updateDrivingForce])

  const onMouseUp = useCallback(() => setDragging(null), [])

  function startDrag(id: string) {
    setDragging(id)
    if (!hasDragged) setHasDragged(true)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <StepNav
        onBack={() => setCurrentStep(2)}
        onNext={() => setCurrentStep(4)}
        nextLabel="Key Axes"
      />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Force Evaluation</h2>
          <p className="text-slate-500">
            Position each force by its <strong>impact</strong> and level of <strong>uncertainty</strong>.
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-1 p-1 rounded-2xl shrink-0"
          style={{ background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.6)' }}>
          {(['matrix', 'vote'] as const).map((mode) => (
            <button key={mode} onClick={() => setEvaluationMode(mode)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200"
              style={evaluationMode === mode
                ? { background: 'rgba(255,255,255,0.8)', color: '#1a1a2e', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }
                : { color: '#64748b' }}>
              {mode === 'matrix' ? '⊞ Matrix' : '≡ Sliders'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Matrix mode ── */}
      {evaluationMode === 'matrix' && (
        <div className="glass-card p-4">
          {/* Drag hint banner — disappears after first interaction */}
          <div className="flex items-center gap-2 mb-3 transition-all duration-500"
            style={{ opacity: hasDragged ? 0 : 1, height: hasDragged ? 0 : 'auto', overflow: 'hidden', marginBottom: hasDragged ? 0 : undefined }}>
            <span className="text-lg">👆</span>
            <p className="text-sm font-medium" style={{ color: '#2563EB' }}>
              Drag each dot to position it — move it towards the top-right to flag it as high impact &amp; uncertain.
            </p>
          </div>

          <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full select-none"
            onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
            style={{ touchAction: 'none', cursor: dragging ? 'grabbing' : 'default' }}>
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {/* Priority zone highlight */}
            <rect x={toPixel(3.5,'x')} y={PAD} width={toPixel(5,'x') - toPixel(3.5,'x')} height={toPixel(3.5,'y') - PAD}
              fill="rgba(37,99,235,0.05)" rx="6" stroke="rgba(37,99,235,0.15)" strokeWidth="1" strokeDasharray="4 3" />

            {/* Grid lines */}
            {[1,2,3,4,5].map((v) => (
              <g key={v}>
                <line x1={toPixel(v,'x')} y1={PAD} x2={toPixel(v,'x')} y2={H-PAD} stroke="rgba(0,0,0,0.06)" strokeWidth="1" />
                <line x1={PAD} y1={H-toPixel(v,'y')} x2={W-PAD} y2={H-toPixel(v,'y')} stroke="rgba(0,0,0,0.06)" strokeWidth="1" />
              </g>
            ))}

            {/* Axes */}
            <line x1={PAD} y1={H-PAD} x2={W-PAD} y2={H-PAD} stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
            <line x1={PAD} y1={PAD}   x2={PAD}   y2={H-PAD} stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />

            {/* Axis labels */}
            <text x={W/2}  y={H-8}    textAnchor="middle" fontSize="11" fill="#94a3b8">Uncertainty →</text>
            <text x={14}   y={H/2}    textAnchor="middle" fontSize="11" fill="#94a3b8" transform={`rotate(-90,14,${H/2})`}>Impact ↑</text>
            <text x={toPixel(4.2,'x')} y={PAD+14} textAnchor="middle" fontSize="9" fill="rgba(37,99,235,0.5)">Priority zone</text>

            {/* Tick labels */}
            {[1,2,3,4,5].map((v) => (
              <g key={v}>
                <text x={toPixel(v,'x')} y={H-PAD+14} textAnchor="middle" fontSize="9" fill="#cbd5e1">{v}</text>
                <text x={PAD-6} y={H-toPixel(v,'y')+4} textAnchor="end"    fontSize="9" fill="#cbd5e1">{v}</text>
              </g>
            ))}

            {/* Force dots */}
            {drivingForces.map((f) => {
              const cx = toPixel(f.uncertainty, 'x')
              const cy = H - toPixel(f.impact, 'y')
              const { fill, stroke } = getColor(f.impact, f.uncertainty)
              const label = f.name.length > 14 ? f.name.slice(0, 13) + '…' : f.name
              const isDraggingThis = dragging === f.id

              return (
                <g key={f.id}
                  onMouseDown={(e) => { e.preventDefault(); startDrag(f.id) }}
                  style={{ cursor: isDraggingThis ? 'grabbing' : 'grab' }}>

                  {/* Pulsing ring — shown until user has dragged once */}
                  {!hasDragged && (
                    <circle cx={cx} cy={cy} r={10} fill="none" stroke={stroke} strokeWidth="1.5">
                      <animate attributeName="r"       values="10;26"     dur="1.8s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.55;0"    dur="1.8s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {/* Glow halo */}
                  <circle cx={cx} cy={cy} r={isDraggingThis ? 20 : 14} fill={stroke}
                    style={{ transition: 'r 0.2s' }} />

                  {/* Main dot */}
                  <circle cx={cx} cy={cy} r={9} fill={fill} filter="url(#glow)" />

                  {/* Grip dots (drag affordance icon) */}
                  <GripDots cx={cx} cy={cy} />

                  {/* Label */}
                  <text x={cx} y={cy - 16} textAnchor="middle" fontSize="9" fill="#374151" fontWeight="600"
                    style={{ pointerEvents: 'none' }}>
                    {label}
                  </text>
                </g>
              )
            })}
          </svg>

          <p className="text-xs mt-2" style={{ color: 'rgba(37,99,235,0.7)' }}>
            Dotted zone (top-right) = high impact + high uncertainty = ideal candidates for your axes.
          </p>
        </div>
      )}

      {/* ── Sliders mode ── */}
      {evaluationMode === 'vote' && (
        <div className="space-y-3">
          {drivingForces.map((f) => {
            const { fill } = getColor(f.impact, f.uncertainty)
            return (
              <div key={f.id} className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-sm text-slate-900">{f.name}</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full text-white" style={{ background: fill }}>
                    {((f.impact + f.uncertainty) / 2).toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-5">
                  {[
                    { key: 'impact'      as const, label: 'Impact',      min: 'Low',     max: 'High' },
                    { key: 'uncertainty' as const, label: 'Uncertainty', min: 'Certain', max: 'Uncertain' },
                  ].map(({ key, label, min, max }) => (
                    <div key={key}>
                      <div className="flex justify-between mb-1.5">
                        <span className="text-xs text-slate-500">{label}</span>
                        <span className="text-xs font-medium text-slate-700">{ratingLabel(f[key], key)}</span>
                      </div>
                      <input type="range" min="1" max="5" step="0.5" value={f[key]}
                        onChange={(e) => updateDrivingForce(f.id, { [key]: parseFloat(e.target.value) })}
                        className="w-full" />
                      <div className="flex justify-between text-xs text-slate-300 mt-0.5">
                        <span>{min}</span><span>{max}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
