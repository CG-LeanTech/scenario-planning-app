'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import type { DrivingForce } from '@/lib/types'
import StepNav from '@/components/layout/StepNav'

const STEEP = [
  { key: 'Social', icon: '👥', color: '#7C3AED', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.2)', hints: ['Demographics', 'Cultural shifts', 'Inequalities', 'Health & wellbeing', 'Migration'] },
  { key: 'Technological', icon: '⚡', color: '#2563EB', bg: 'rgba(37,99,235,0.08)', border: 'rgba(37,99,235,0.2)', hints: ['AI & automation', 'Digitalization', 'Energy tech', 'Biotech', 'Connectivity'] },
  { key: 'Economic', icon: '📈', color: '#D97706', bg: 'rgba(217,119,6,0.08)', border: 'rgba(217,119,6,0.2)', hints: ['Growth & recession', 'Trade flows', 'Job markets', 'Finance', 'Supply chains'] },
  { key: 'Environmental', icon: '🌍', color: '#059669', bg: 'rgba(5,150,105,0.08)', border: 'rgba(5,150,105,0.2)', hints: ['Climate change', 'Resource scarcity', 'Biodiversity', 'Disasters', 'Regulation'] },
  { key: 'Political', icon: '🏛️', color: '#0891B2', bg: 'rgba(8,145,178,0.08)', border: 'rgba(8,145,178,0.2)', hints: ['Governance', 'Geopolitics', 'Conflicts', 'Regulation', 'Power shifts'] },
]

const CATEGORY_STYLE: Record<string, { bg: string; color: string }> = {
  Social:          { bg: 'rgba(124,58,237,0.12)', color: '#7C3AED' },
  Technological:   { bg: 'rgba(37,99,235,0.12)',  color: '#2563EB' },
  Economic:        { bg: 'rgba(217,119,6,0.12)',  color: '#D97706' },
  Environmental:   { bg: 'rgba(5,150,105,0.12)',  color: '#059669' },
  Political:       { bg: 'rgba(8,145,178,0.12)',  color: '#0891B2' },
}

export default function StepDrivingForces() {
  const focalQuestion = useStore((s) => s.focalQuestion)
  const drivingForces = useStore((s) => s.drivingForces)
  const inputMode = useStore((s) => s.inputMode)
  const setInputMode = useStore((s) => s.setInputMode)
  const addDrivingForce = useStore((s) => s.addDrivingForce)
  const removeDrivingForce = useStore((s) => s.removeDrivingForce)
  const updateDrivingForce = useStore((s) => s.updateDrivingForce)
  const setDrivingForces = useStore((s) => s.setDrivingForces)
  const setCurrentStep = useStore((s) => s.setCurrentStep)

  const [loading, setLoading] = useState(false)
  const [aiUsed, setAiUsed] = useState<boolean | null>(null)
  const [newForce, setNewForce] = useState({ name: '', description: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Partial<DrivingForce>>({})
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)

  async function suggestForces() {
    setLoading(true)
    try {
      const res = await fetch('/api/suggest-forces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focalQuestion }),
      })
      const data = await res.json()
      setDrivingForces(data.forces)
      setAiUsed(data.aiUsed)
    } finally {
      setLoading(false)
    }
  }

  function addManual() {
    if (!newForce.name.trim()) return
    addDrivingForce({ name: newForce.name, description: newForce.description, impact: 3, uncertainty: 3 })
    setNewForce({ name: '', description: '' })
  }

  function startEdit(f: DrivingForce) {
    setEditingId(f.id)
    setEditValues({ name: f.name, description: f.description })
  }

  function saveEdit(id: string) {
    updateDrivingForce(id, editValues)
    setEditingId(null)
  }

  const canContinue = drivingForces.length >= 4

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <StepNav
        onBack={() => setCurrentStep(1)}
        onNext={() => setCurrentStep(3)}
        nextLabel="Evaluation"
        nextDisabled={!canContinue}
      />

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-gray-900">Driving Forces</h2>
        <p className="text-slate-500">Identify the major trends that will shape this future. Aim for 6 to 8 forces.</p>
      </div>

      {/* STEEP inspiration */}
      <div className="glass-card p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Areas to explore — STEEP</p>
        <div className="flex gap-2 flex-wrap">
          {STEEP.map((cat) => {
            const isExpanded = expandedCategory === cat.key
            return (
              <button key={cat.key}
                onClick={() => setExpandedCategory(isExpanded ? null : cat.key)}
                className="transition-all duration-200 rounded-xl px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                style={{
                  background: isExpanded ? cat.bg : 'rgba(255,255,255,0.5)',
                  color: isExpanded ? cat.color : '#64748b',
                  border: isExpanded ? `1.5px solid ${cat.border}` : '1.5px solid rgba(148,163,184,0.25)',
                }}>
                <span>{cat.icon}</span> {cat.key}
              </button>
            )
          })}
        </div>
        {expandedCategory && (() => {
          const cat = STEEP.find((c) => c.key === expandedCategory)!
          return (
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/40">
              {cat.hints.map((hint) => (
                <span key={hint} className="text-xs px-2.5 py-1 rounded-lg" style={{ background: cat.bg, color: cat.color }}>{hint}</span>
              ))}
            </div>
          )
        })()}
      </div>

      {/* Mode toggle */}
      <div className="flex gap-1 p-1 rounded-2xl w-fit"
        style={{ background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.6)' }}>
        {(['ai', 'manual'] as const).map((mode) => (
          <button key={mode} onClick={() => setInputMode(mode)}
            className="px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all duration-200"
            style={inputMode === mode
              ? { background: 'rgba(255,255,255,0.8)', color: '#1a1a2e', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }
              : { color: '#64748b' }}>
            {mode === 'ai' ? '✦ AI Mode' : '✎ Manual'}
          </button>
        ))}
      </div>

      {inputMode === 'ai' && (
        <div className="glass-card p-5 space-y-3">
          <p className="text-sm text-slate-600">The AI will analyze your focal question and suggest relevant driving forces from recent trends.</p>
          <button onClick={suggestForces} disabled={loading}
            className="glass-btn-primary font-medium px-5 py-2.5 rounded-xl text-sm cursor-pointer flex items-center gap-2">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />Analyzing…</>
              : drivingForces.length > 0 ? '↺ Regenerate suggestions' : '✦ Generate driving forces'}
          </button>
          {aiUsed === false && drivingForces.length > 0 && (
            <p className="text-xs px-3 py-2 rounded-xl" style={{ background: 'rgba(217,119,6,0.1)', color: '#D97706', border: '1px solid rgba(217,119,6,0.2)' }}>
              API key not configured — demo suggestions shown.
            </p>
          )}
          {aiUsed === true && (
            <p className="text-xs px-3 py-2 rounded-xl" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.2)' }}>
              ✓ Generated by AI with web search
            </p>
          )}
        </div>
      )}

      {inputMode === 'manual' && (
        <div className="glass-card p-5 space-y-3">
          <input type="text" value={newForce.name}
            onChange={(e) => setNewForce((p) => ({ ...p, name: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && addManual()}
            placeholder="Force name…" className="glass-input w-full rounded-xl px-4 py-2.5 text-sm" />
          <div className="flex gap-3">
            <textarea value={newForce.description}
              onChange={(e) => setNewForce((p) => ({ ...p, description: e.target.value }))}
              placeholder="Description (optional)" rows={2}
              className="glass-input flex-1 rounded-xl px-4 py-2.5 text-sm resize-none" />
            <button onClick={addManual} disabled={!newForce.name.trim()}
              className="glass-btn-primary font-medium px-5 rounded-xl text-sm cursor-pointer self-stretch">+ Add</button>
          </div>
        </div>
      )}

      {drivingForces.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-semibold text-slate-700">{drivingForces.length} force{drivingForces.length > 1 ? 's' : ''} identified</span>
            <span className="text-xs" style={{ color: canContinue ? '#059669' : '#D97706' }}>
              {canContinue ? '✓ Minimum reached' : `Minimum 4 (${4 - drivingForces.length} more needed)`}
            </span>
          </div>

          {drivingForces.map((f) => {
            const catStyle = CATEGORY_STYLE[f.category ?? ''] ?? { bg: 'rgba(100,116,139,0.1)', color: '#64748b' }
            return (
              <div key={f.id} className="glass-card p-4">
                {editingId === f.id ? (
                  <div className="space-y-2">
                    <input value={editValues.name ?? ''} onChange={(e) => setEditValues((p) => ({ ...p, name: e.target.value }))}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm" placeholder="Name" />
                    <textarea value={editValues.description ?? ''} onChange={(e) => setEditValues((p) => ({ ...p, description: e.target.value }))}
                      rows={2} className="glass-input w-full rounded-xl px-3 py-2 text-sm resize-none" placeholder="Description" />
                    <div className="flex gap-2">
                      <button onClick={() => saveEdit(f.id)} className="glass-btn-primary text-xs px-3 py-1.5 rounded-lg cursor-pointer">Save</button>
                      <button onClick={() => setEditingId(null)} className="glass-btn text-xs text-slate-600 px-3 py-1.5 rounded-lg cursor-pointer">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-slate-900 text-sm">{f.name}</span>
                        {f.category && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: catStyle.bg, color: catStyle.color }}>{f.category}</span>}
                      </div>
                      {f.description && <p className="text-xs text-slate-500 leading-relaxed">{f.description}</p>}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => startEdit(f)} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer text-sm">✎</button>
                      <button onClick={() => removeDrivingForce(f.id)} className="text-slate-400 hover:text-red-500 p-1 cursor-pointer text-sm">✕</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {inputMode === 'ai' && (
            <button onClick={() => setInputMode('manual')}
              className="w-full rounded-2xl p-3 text-sm cursor-pointer transition-all"
              style={{ border: '2px dashed rgba(148,163,184,0.4)', color: '#94a3b8', background: 'rgba(255,255,255,0.2)' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(37,99,235,0.4)'; e.currentTarget.style.color = '#2563EB' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(148,163,184,0.4)'; e.currentTarget.style.color = '#94a3b8' }}>
              + Add a force manually
            </button>
          )}
        </div>
      )}
    </div>
  )
}
