'use client'

import { useState, useRef, useEffect } from 'react'
import { useStore } from '@/lib/store'
import type { Scenario, SignalType } from '@/lib/types'
import ExportMenu from '@/components/layout/ExportMenu'
import StepNav from '@/components/layout/StepNav'

const CELL_STYLE = {
  TR: { bg: 'rgba(37,99,235,0.06)',   accent: '#2563EB' },
  TL: { bg: 'rgba(124,58,237,0.06)',  accent: '#7C3AED' },
  BR: { bg: 'rgba(217,119,6,0.06)',   accent: '#D97706' },
  BL: { bg: 'rgba(100,116,139,0.04)', accent: '#64748b' },
}

const BORDER      = '1px solid rgba(148,163,184,0.2)'
const BORDER_AXIS = '1.5px solid rgba(148,163,184,0.28)'

const WARNING_SECTIONS = [
  { type: 'monitoring' as SignalType, label: 'Monitor', icon: '📡', color: '#2563EB', bg: 'rgba(37,99,235,0.06)', border: 'rgba(37,99,235,0.18)', placeholder: 'e.g. EV penetration rate, interest rates…' },
  { type: 'action'     as SignalType, label: 'Actions to take', icon: '⚡', color: '#059669', bg: 'rgba(5,150,105,0.06)', border: 'rgba(5,150,105,0.18)', placeholder: 'e.g. Train teams on EVs, adjust inventory…' },
]

/* ── Editable item in Early Warnings list ── */
function WarningItem({ id, text, color, border, onUpdate, onRemove }: {
  id: string; text: string; color: string; border: string
  onUpdate: (id: string, text: string) => void
  onRemove: (id: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [val, setVal]         = useState(text)
  const ref                   = useRef<HTMLInputElement>(null)
  useEffect(() => { if (editing) ref.current?.focus() }, [editing])

  function save() { onUpdate(id, val.trim() || text); setEditing(false) }

  return (
    <div className="flex items-center gap-2 group rounded-xl px-3 py-2 transition-all"
      style={{ background: editing ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.45)', border: `1px solid ${editing ? border : 'transparent'}` }}>
      <span className="text-xs shrink-0" style={{ color }}>▸</span>
      {editing
        ? <input ref={ref} value={val} onChange={(e) => setVal(e.target.value)}
            onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
            className="flex-1 bg-transparent outline-none text-sm text-slate-800" />
        : <span className="flex-1 text-sm text-slate-800 cursor-text" onClick={() => setEditing(true)}>{text}</span>
      }
      <button onClick={() => onRemove(id)}
        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 cursor-pointer transition-all text-xs shrink-0">✕</button>
    </div>
  )
}

/* ── Scenario cell ── */
function ScenarioCell({ sc, editingNameId, setEditingNameId, updateScenario, gridColumn, gridRow, borderRight, borderBottom }: {
  sc: Scenario; editingNameId: string | null; setEditingNameId: (id: string | null) => void
  updateScenario: (id: string, u: Partial<Scenario>) => void
  gridColumn: string; gridRow: string; borderRight?: boolean; borderBottom?: boolean
}) {
  const style = CELL_STYLE[sc.quadrant as keyof typeof CELL_STYLE]
  return (
    <div style={{ gridColumn, gridRow, background: style.bg, borderRight: borderRight ? BORDER : undefined, borderBottom: borderBottom ? BORDER : undefined, padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '220px' }}>
      {editingNameId === sc.id
        ? <input autoFocus value={sc.name}
            onChange={(e) => updateScenario(sc.id, { name: e.target.value })}
            onBlur={() => setEditingNameId(null)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingNameId(null)}
            className="font-bold bg-transparent border-b-2 outline-none w-full text-base"
            style={{ borderColor: style.accent, color: '#1a1a2e' }} />
        : <button onClick={() => setEditingNameId(sc.id)}
            className="font-bold text-left cursor-text hover:opacity-70 transition-opacity text-base text-slate-900 flex items-center gap-1.5 group">
            <span style={{ color: style.accent }}>▸</span>
            {sc.name}
            <span className="text-xs opacity-0 group-hover:opacity-30 transition-opacity">✎</span>
          </button>
      }
      <div className="flex-1 flex flex-col gap-1.5">
        <textarea placeholder="Write the narrative for this scenario…" value={sc.narrative}
          onChange={(e) => updateScenario(sc.id, { narrative: e.target.value })}
          rows={6} className="glass-input flex-1 w-full rounded-xl px-3 py-2 text-sm resize-none" style={{ minHeight: '120px' }} />
        {sc.narrative && (
          <button onClick={() => updateScenario(sc.id, { narrative: '' })}
            className="text-xs text-slate-400 hover:text-red-500 cursor-pointer transition-colors self-start">✕ Clear</button>
        )}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════ */
export default function StepScenarios() {
  const scenarios        = useStore((s) => s.scenarios)
  const xAxis            = useStore((s) => s.xAxis)
  const yAxis            = useStore((s) => s.yAxis)
  const focalQuestion    = useStore((s) => s.focalQuestion)
  const updateScenario   = useStore((s) => s.updateScenario)
  const setCurrentStep   = useStore((s) => s.setCurrentStep)
  const earlyWarnings    = useStore((s) => s.earlyWarnings)
  const addEarlyWarning  = useStore((s) => s.addEarlyWarning)
  const updateEarlyWarning = useStore((s) => s.updateEarlyWarning)
  const removeEarlyWarning = useStore((s) => s.removeEarlyWarning)

  const [generating, setGenerating]         = useState(false)
  const [generatingW, setGeneratingW]       = useState(false)
  const [aiUsed, setAiUsed]                 = useState<boolean | null>(null)
  const [aiUsedW, setAiUsedW]               = useState<boolean | null>(null)
  const [editingNameId, setEditingNameId]   = useState<string | null>(null)
  const [drafts, setDrafts]                 = useState<Record<SignalType, string>>({ monitoring: '', action: '' })

  if (!xAxis || !yAxis) return null

  const byQ = Object.fromEntries(scenarios.map((s) => [s.quadrant, s])) as Record<string, Scenario>

  /* ── Generate narratives ── */
  async function generateNarratives() {
    setGenerating(true)
    try {
      const res  = await fetch('/api/generate-narratives', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ focalQuestion, xAxis, yAxis, scenarios }) })
      const data = await res.json()
      setAiUsed(data.aiUsed)
      Object.entries(data.results as Record<string, { title: string; narrative: string }>).forEach(
        ([id, { title, narrative }]) => updateScenario(id, { name: title, narrative })
      )
    } finally { setGenerating(false) }
  }

  /* ── Generate early warnings ── */
  async function generateWarnings() {
    setGeneratingW(true)
    try {
      const res  = await fetch('/api/generate-warnings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ focalQuestion, xAxis, yAxis, scenarios }) })
      const data = await res.json()
      setAiUsedW(data.aiUsed)
      ;(data.monitoring as string[]).forEach((t) => addEarlyWarning('monitoring', t))
      ;(data.actions     as string[]).forEach((t) => addEarlyWarning('action', t))
    } finally { setGeneratingW(false) }
  }

  function addManual(type: SignalType) {
    const text = drafts[type].trim()
    if (!text) return
    addEarlyWarning(type, text)
    setDrafts((p) => ({ ...p, [type]: '' }))
  }

  const allNarrativesDone = scenarios.every((s) => s.narrative.trim().length > 0)

  return (
    <div className="max-w-6xl mx-auto space-y-5" id="scenarios-export">
      <StepNav onBack={() => setCurrentStep(4)} />

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-900">Your 4 Scenarios</h2>
          <p className="text-slate-500">
            <span className="font-medium text-blue-600">{xAxis.force.name}</span>
            <span className="text-slate-300 mx-2">×</span>
            <span className="font-medium text-violet-600">{yAxis.force.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={generateNarratives} disabled={generating}
            className="glass-btn-violet font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 text-sm">
            {generating
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />Generating…</>
              : allNarrativesDone ? '↺ Regenerate' : '✦ Generate narratives'}
          </button>
          <ExportMenu />
        </div>
      </div>

      {/* Status — narratives */}
      {aiUsed === false && <p className="text-xs px-4 py-2 rounded-xl w-fit" style={{ background: 'rgba(217,119,6,0.1)', color: '#D97706', border: '1px solid rgba(217,119,6,0.2)' }}>API key not configured — demo narratives generated.</p>}
      {aiUsed === true  && <p className="text-xs px-4 py-2 rounded-xl w-fit" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.2)' }}>✓ Narratives generated by AI</p>}

      {/* ── 2×2 matrix table ── */}
      <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: '38px 160px 1fr 1fr', gridTemplateRows: 'auto auto 1fr 1fr', overflow: 'hidden', padding: 0 }}>

        <div style={{ gridColumn: '1/3', gridRow: '1/3', borderRight: BORDER_AXIS, borderBottom: BORDER_AXIS }} />

        {/* X axis header */}
        <div style={{ gridColumn: '3/5', gridRow: '1', borderBottom: BORDER, background: 'rgba(37,99,235,0.06)', padding: '12px 20px' }}>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: '#2563EB' }}>X</span>
            <span className="font-bold text-blue-700 text-sm">{xAxis.force.name}</span>
          </div>
        </div>

        <div style={{ gridColumn: '3', gridRow: '2', borderRight: BORDER, borderBottom: BORDER_AXIS, background: 'rgba(37,99,235,0.03)', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="text-sm font-semibold text-center" style={{ color: '#2563EB' }}>← {xAxis.negativePole}</span>
        </div>
        <div style={{ gridColumn: '4', gridRow: '2', borderBottom: BORDER_AXIS, background: 'rgba(37,99,235,0.03)', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="text-sm font-semibold text-center" style={{ color: '#2563EB' }}>{xAxis.positivePole} →</span>
        </div>

        {/* Y axis name */}
        <div style={{ gridColumn: '1', gridRow: '3/5', borderRight: BORDER, background: 'rgba(124,58,237,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: '#7C3AED' }}>Y</span>
            <span className="font-bold text-violet-700 text-xs tracking-wide">{yAxis.force.name}</span>
          </div>
        </div>

        <div style={{ gridColumn: '2', gridRow: '3', borderRight: BORDER_AXIS, borderBottom: BORDER, background: 'rgba(124,58,237,0.03)', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="text-sm font-semibold text-center" style={{ color: '#7C3AED' }}>{yAxis.positivePole} ↑</span>
        </div>
        <div style={{ gridColumn: '2', gridRow: '4', borderRight: BORDER_AXIS, background: 'rgba(124,58,237,0.03)', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="text-sm font-semibold text-center" style={{ color: '#7C3AED' }}>↓ {yAxis.negativePole}</span>
        </div>

        {byQ['TL'] && <ScenarioCell sc={byQ['TL']} editingNameId={editingNameId} setEditingNameId={setEditingNameId} updateScenario={updateScenario} gridColumn="3" gridRow="3" borderRight borderBottom />}
        {byQ['TR'] && <ScenarioCell sc={byQ['TR']} editingNameId={editingNameId} setEditingNameId={setEditingNameId} updateScenario={updateScenario} gridColumn="4" gridRow="3" borderBottom />}
        {byQ['BL'] && <ScenarioCell sc={byQ['BL']} editingNameId={editingNameId} setEditingNameId={setEditingNameId} updateScenario={updateScenario} gridColumn="3" gridRow="4" borderRight />}
        {byQ['BR'] && <ScenarioCell sc={byQ['BR']} editingNameId={editingNameId} setEditingNameId={setEditingNameId} updateScenario={updateScenario} gridColumn="4" gridRow="4" />}
      </div>

      {/* ── Early Warning Signals ── */}
      <div className="space-y-4">
        {/* Section header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Early Warning Signals</h3>
            <p className="text-sm text-slate-500">What to monitor to detect which scenario is unfolding, and what actions to take now.</p>
          </div>
          <button onClick={generateWarnings} disabled={generatingW}
            className="glass-btn-primary font-semibold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-2 text-sm shrink-0">
            {generatingW
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />Generating…</>
              : earlyWarnings.length > 0 ? '↺ Regenerate with AI' : '✦ Generate with AI'}
          </button>
        </div>

        {/* Status — warnings */}
        {aiUsedW === false && <p className="text-xs px-4 py-2 rounded-xl w-fit" style={{ background: 'rgba(217,119,6,0.1)', color: '#D97706', border: '1px solid rgba(217,119,6,0.2)' }}>API key not configured — demo suggestions shown.</p>}
        {aiUsedW === true  && <p className="text-xs px-4 py-2 rounded-xl w-fit" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.2)' }}>✓ Generated by AI from your scenarios</p>}

        {/* Two columns */}
        <div className="grid grid-cols-2 gap-4">
          {WARNING_SECTIONS.map((sec) => {
            const items = earlyWarnings.filter((w) => w.type === sec.type)
            return (
              <div key={sec.type} className="glass-card p-4 space-y-3 flex flex-col"
                style={{ background: sec.bg, borderColor: sec.border }}>
                <div className="flex items-center gap-2">
                  <span className="text-base">{sec.icon}</span>
                  <h4 className="font-bold text-sm" style={{ color: sec.color }}>{sec.label}</h4>
                  <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.6)', color: sec.color, border: `1px solid ${sec.border}` }}>
                    {items.length}
                  </span>
                </div>

                <div className="flex-1 space-y-1 min-h-[80px]">
                  {items.length === 0
                    ? <p className="text-xs text-slate-400 italic text-center py-4">Add items manually or generate with AI</p>
                    : items.map((w) => (
                        <WarningItem key={w.id} id={w.id} text={w.text} color={sec.color} border={sec.border}
                          onUpdate={updateEarlyWarning} onRemove={removeEarlyWarning} />
                      ))
                  }
                </div>

                <div className="flex gap-2 pt-1 border-t border-white/40">
                  <input value={drafts[sec.type]}
                    onChange={(e) => setDrafts((p) => ({ ...p, [sec.type]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && addManual(sec.type)}
                    placeholder={sec.placeholder}
                    className="glass-input flex-1 rounded-xl px-3 py-2 text-sm" />
                  <button onClick={() => addManual(sec.type)} disabled={!drafts[sec.type].trim()}
                    className="px-4 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-30 text-white"
                    style={{ background: sec.color }}>
                    +
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
