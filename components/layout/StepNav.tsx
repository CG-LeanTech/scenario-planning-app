'use client'

interface StepNavProps {
  onBack?: () => void
  onNext?: () => void
  nextLabel?: string
  nextDisabled?: boolean
  backLabel?: string
}

export default function StepNav({
  onBack,
  onNext,
  nextLabel = 'Continue',
  nextDisabled = false,
  backLabel = '← Back',
}: StepNavProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      {onBack ? (
        <button
          onClick={onBack}
          className="glass-btn text-slate-600 font-medium px-4 py-2 rounded-xl text-sm cursor-pointer"
        >
          {backLabel}
        </button>
      ) : <div />}

      {onNext && (
        <button
          onClick={onNext}
          disabled={nextDisabled}
          className="glass-btn-primary font-semibold px-6 py-2.5 rounded-xl cursor-pointer text-sm"
        >
          {nextLabel} →
        </button>
      )}
    </div>
  )
}
