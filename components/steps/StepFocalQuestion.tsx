'use client'

import { useStore } from '@/lib/store'
import StepNav from '@/components/layout/StepNav'

const HORIZON_OPTIONS = ['5', '10', '15', '20', '25', '30']

export default function StepFocalQuestion() {
  const focalQuestion = useStore((s) => s.focalQuestion)
  const updateFocalQuestion = useStore((s) => s.updateFocalQuestion)
  const setCurrentStep = useStore((s) => s.setCurrentStep)

  const canContinue = focalQuestion.topic.trim().length >= 5

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <StepNav
        onNext={() => setCurrentStep(2)}
        nextLabel="Driving Forces"
        nextDisabled={!canContinue}
      />

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-gray-900">Focal Question</h2>
        <p className="text-slate-500">Define the challenge or question on which you want to build scenarios.</p>
      </div>

      <div className="glass-card p-6 space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            What is the focal issue? <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={focalQuestion.topic}
            onChange={(e) => updateFocalQuestion({ topic: e.target.value })}
            placeholder="e.g. The future of work in Europe, The future of urban mobility…"
            className="glass-input w-full rounded-xl px-4 py-3 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Time horizon</label>
          <div className="flex gap-2 flex-wrap">
            {HORIZON_OPTIONS.map((h) => (
              <button
                key={h}
                onClick={() => updateFocalQuestion({ horizon: h })}
                className="px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all duration-200"
                style={
                  focalQuestion.horizon === h
                    ? { background: 'linear-gradient(135deg, rgba(37,99,235,0.85), rgba(124,58,237,0.85))', color: 'white', border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }
                    : { background: 'rgba(255,255,255,0.65)', color: '#475569', border: '1.5px solid rgba(148,163,184,0.4)', backdropFilter: 'blur(8px)' }
                }
              >
                {h} years
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            Context & stakes{' '}
            <span className="text-slate-400 font-normal">(optional — helps the AI refine suggestions)</span>
          </label>
          <textarea
            value={focalQuestion.context}
            onChange={(e) => updateFocalQuestion({ context: e.target.value })}
            placeholder="Describe the context, stakeholders involved, main challenges…"
            rows={4}
            className="glass-input w-full rounded-xl px-4 py-3 text-sm resize-none"
          />
        </div>
      </div>

      {canContinue && (
        <div className="rounded-2xl p-4 text-sm"
          style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)', backdropFilter: 'blur(8px)' }}>
          <span className="font-semibold text-blue-700">Question:</span>{' '}
          <span className="text-blue-800">
            What possible futures for <em>{focalQuestion.topic}</em> over the next {focalQuestion.horizon} years?
          </span>
        </div>
      )}
    </div>
  )
}
