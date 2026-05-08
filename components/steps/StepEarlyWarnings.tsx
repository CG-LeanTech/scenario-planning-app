'use client'

import { useState, useRef, useEffect } from 'react'
import { useStore } from '@/lib/store'
import type { SignalType } from '@/lib/types'
import StepNav from '@/components/layout/StepNav'
import ExportMenu from '@/components/layout/ExportMenu'

const SECTIONS: { type: SignalType; label: string; icon: string; color: string; bg: string; border: string; placeholder: string }[] = [
  {
    type: 'monitoring',
    label: 'Raise awareness — Monitor',
    icon: '📡',
    color: '#2563EB',
    bg: 'rgba(37,99,235,0.06)',
    border: 'rgba(37,99,235,0.18)',
    placeholder: 'e.g. Fuel prices, EV penetration rate, Consumer sentiment index…',
  },
  {
    type: 'action',
    label: 'Actions to take',
    icon: '⚡',
    color: '#059669',
    bg: 'rgba(5,150,105,0.06)',
    border: 'rgba(5,150,105,0.18)',
    placeholder: 'e.g. Train teams on EV refurbishing, Adjust inventory strategy…',
  },
]

function EditableItem({
  id, text, color, border,
  onUpdate, onRemove,
}: {
  id: string; text: string; color: string; border: string
  onUpdate: (id: string, text: string) => void
  onRemove: (id: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(text)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (editing) inputRef.current?.focus() }, [editing])

  function save() {
    onUpdate(id, val.trim() || text)
    setEditing(false)
  }

  return (
    <div className="flex items-center gap-2 group rounded-xl px-3 py-2 transition-all duration-150"
      style={{ background: editing ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.45)', border: `1px solid ${editing ? border : 'transparent'}` }}>
      <span className="text-xs shrink-0" style={{ color }}>▸</span>
      {editing ? (
        <input
          ref={inputRef}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
          className="flex-1 bg-transparent outline-none text-sm text-slate-800"
        />
      ) : (
        <span
          className="flex-1 text-sm text-slate-800 cursor-text"
          onClick={() => setEditing(true)}
        >
          {text}
        </span>
      )}
      <button
        onClick={() => onRemove(id)}
        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 cursor-pointer transition-all text-xs shrink-0"
      >
        ✕
      </button>
    </div>
  )
}

export default function StepEarlyWarnings() {
  const earlyWarnings    = useStore((s) => s.earlyWarnings)
  const addEarlyWarning  = useStore((s) => s.addEarlyWarning)
  const updateEarlyWarning = useStore((s) => s.updateEarlyWarning)
  const removeEarlyWarning = useStore((s) => s.removeEarlyWarning)
  const setCurrentStep   = useStore((s) => s.setCurrentStep)

  const [drafts, setDrafts] = useState<Record<SignalType, string>>({ monitoring: '', action: '' })

  function add(type: SignalType) {
    const text = drafts[type].trim()
    if (!text) return
    addEarlyWarning(type, text)
    setDrafts((p) => ({ ...p, [type]: '' }))
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <StepNav onBack={() => setCurrentStep(5)} />

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-900">Early Warning Signals</h2>
          <p className="text-slate-500">
            What should you monitor to detect which scenario is unfolding?
            What actions can you take now regardless of the scenario?
          </p>
        </div>
        <ExportMenu />
      </div>

      <div className="grid grid-cols-2 gap-5">
        {SECTIONS.map((sec) => {
          const items = earlyWarnings.filter((w) => w.type === sec.type)
          return (
            <div key={sec.type} className="glass-card p-5 space-y-4 flex flex-col"
              style={{ background: sec.bg, borderColor: sec.border }}>

              {/* Section header */}
              <div className="flex items-center gap-2">
                <span className="text-lg">{sec.icon}</span>
                <h3 className="font-bold text-sm" style={{ color: sec.color }}>{sec.label}</h3>
                <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: sec.bg, color: sec.color, border: `1px solid ${sec.border}` }}>
                  {items.length}
                </span>
              </div>

              {/* Items list */}
              <div className="space-y-1 flex-1 min-h-[120px]">
                {items.length === 0 && (
                  <p className="text-xs text-slate-400 italic px-3 py-4 text-center">
                    Add your first item below
                  </p>
                )}
                {items.map((w) => (
                  <EditableItem
                    key={w.id}
                    id={w.id}
                    text={w.text}
                    color={sec.color}
                    border={sec.border}
                    onUpdate={updateEarlyWarning}
                    onRemove={removeEarlyWarning}
                  />
                ))}
              </div>

              {/* Add input */}
              <div className="flex gap-2 pt-1 border-t border-white/40">
                <input
                  value={drafts[sec.type]}
                  onChange={(e) => setDrafts((p) => ({ ...p, [sec.type]: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && add(sec.type)}
                  placeholder={sec.placeholder}
                  className="glass-input flex-1 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  onClick={() => add(sec.type)}
                  disabled={!drafts[sec.type].trim()}
                  className="glass-btn-primary px-4 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-40"
                  style={{ background: `linear-gradient(135deg, ${sec.color}cc, ${sec.color}aa)` }}
                >
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary hint */}
      {earlyWarnings.length > 0 && (
        <div className="glass-card p-4 flex items-center gap-3 text-sm"
          style={{ background: 'rgba(255,255,255,0.4)' }}>
          <span className="text-2xl">✓</span>
          <div>
            <span className="font-semibold text-slate-700">
              {earlyWarnings.filter(w => w.type === 'monitoring').length} signals to monitor
            </span>
            <span className="text-slate-300 mx-2">·</span>
            <span className="font-semibold text-slate-700">
              {earlyWarnings.filter(w => w.type === 'action').length} actions identified
            </span>
            <span className="block text-xs text-slate-400 mt-0.5">These are included in your CSV and PowerPoint exports.</span>
          </div>
        </div>
      )}
    </div>
  )
}
