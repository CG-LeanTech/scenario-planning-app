'use client'

import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/store'

const steps = [
  { n: '1', label: 'Focal Question', icon: '◎' },
  { n: '2', label: 'Driving Forces', icon: '⟁' },
  { n: '3', label: 'Evaluation', icon: '⊞' },
  { n: '4', label: 'Key Axes', icon: '⊕' },
  { n: '5', label: 'Scenarios', icon: '◈' },
]

export default function Home() {
  const router = useRouter()
  const reset = useStore((s) => s.reset)

  function startSession() {
    reset()
    router.push('/session')
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 min-h-screen">
      <div className="max-w-2xl w-full space-y-8">

        {/* Hero card */}
        <div className="glass-card p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium"
            style={{ background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.25)', color: '#2563EB' }}>
            ✦ Kahane Method
          </div>

          <div className="space-y-3">
            <h1 className="text-5xl font-bold tracking-tight text-gray-900">
              Scenario{' '}
              <span style={{
                background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 50%, #ec4899 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Planning
              </span>
            </h1>
            <p className="text-lg text-slate-500 max-w-md mx-auto leading-relaxed">
              Explore possible futures to make better decisions today.
            </p>
          </div>

          <button
            onClick={startSession}
            className="glass-btn-primary font-semibold px-10 py-4 rounded-2xl text-lg cursor-pointer inline-flex items-center gap-2"
          >
            New Session
            <span className="text-xl">→</span>
          </button>

          <p className="text-xs text-slate-400">
            AI-assisted · PDF &amp; Slides export · Manual mode available
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-5 gap-2">
          {steps.map(({ n, label, icon }) => (
            <div key={n} className="glass-card p-3 text-center space-y-1.5">
              <div className="text-xl">{icon}</div>
              <div className="text-xs text-slate-400 font-medium">{n}</div>
              <div className="text-xs font-semibold text-slate-700 leading-tight">{label}</div>
            </div>
          ))}
        </div>

        {/* Quote */}
        <div className="glass-card p-6">
          <blockquote className="text-slate-500 italic text-sm leading-relaxed">
            "Scenario planning helps us think carefully about the future so that we can act more wisely in the present."
          </blockquote>
          <p className="text-xs text-slate-400 mt-2 not-italic">
            — Adam Kahane, <em>Transformative Scenario Planning</em>
          </p>
        </div>
      </div>
    </main>
  )
}
