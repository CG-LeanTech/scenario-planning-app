'use client'

import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/store'

const STEPS = [
  { n: 1, label: 'Focal Question' },
  { n: 2, label: 'Driving Forces' },
  { n: 3, label: 'Evaluation' },
  { n: 4, label: 'Key Axes' },
  { n: 5, label: 'Scenarios' },
]

export default function StepIndicator() {
  const router = useRouter()
  const currentStep = useStore((s) => s.currentStep)
  const setCurrentStep = useStore((s) => s.setCurrentStep)
  const drivingForces = useStore((s) => s.drivingForces)
  const focalQuestion = useStore((s) => s.focalQuestion)

  function canNavigateTo(step: number) {
    if (step === 1) return true
    if (step === 2) return focalQuestion.topic.trim().length >= 5
    if (step >= 3) return drivingForces.length >= 4
    return step <= currentStep
  }

  return (
    <nav
      className="sticky top-0 z-30"
      style={{
        background: 'rgba(255,255,255,0.55)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.6)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
      }}
    >
      <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <button
          onClick={() => router.push('/')}
          className="text-sm font-bold shrink-0 cursor-pointer hover:opacity-70 transition-opacity"
          style={{
            background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          🔭 Scenario Planning
        </button>

        <div className="flex items-center gap-1 overflow-x-auto">
          {STEPS.map(({ n, label }, i) => {
            const done = currentStep > n
            const active = currentStep === n
            const navigable = canNavigateTo(n)

            return (
              <div key={n} className="flex items-center gap-1">
                {i > 0 && (
                  <div className="w-5 h-px hidden sm:block"
                    style={{ background: done ? 'rgba(37,99,235,0.4)' : 'rgba(0,0,0,0.1)' }} />
                )}
                <button
                  onClick={() => navigable && !active && setCurrentStep(n)}
                  disabled={!navigable}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-all duration-200"
                  style={
                    active
                      ? { background: 'linear-gradient(135deg, rgba(37,99,235,0.85), rgba(124,58,237,0.85))', color: 'white', boxShadow: '0 4px 12px rgba(37,99,235,0.3)', border: '1px solid rgba(255,255,255,0.2)' }
                      : done
                      ? { background: 'rgba(37,99,235,0.08)', color: '#2563EB', border: '1px solid rgba(37,99,235,0.15)' }
                      : navigable
                      ? { background: 'rgba(255,255,255,0.4)', color: '#64748b', border: '1px solid rgba(255,255,255,0.6)' }
                      : { color: '#cbd5e1', cursor: 'not-allowed', background: 'transparent', border: 'none' }
                  }
                >
                  <span className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
                    style={
                      active ? { background: 'rgba(255,255,255,0.25)', color: 'white' }
                      : done ? { background: 'rgba(37,99,235,0.15)', color: '#2563EB' }
                      : { background: 'rgba(0,0,0,0.05)', color: '#94a3b8' }
                    }>
                    {done ? '✓' : n}
                  </span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
