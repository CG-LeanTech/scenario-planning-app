'use client'

import { useStore } from '@/lib/store'
import StepIndicator from '@/components/layout/StepIndicator'
import StepFocalQuestion from '@/components/steps/StepFocalQuestion'
import StepDrivingForces from '@/components/steps/StepDrivingForces'
import StepEvaluation from '@/components/steps/StepEvaluation'
import StepSelectAxes from '@/components/steps/StepSelectAxes'
import StepScenarios from '@/components/steps/StepScenarios'

export default function SessionPage() {
  const currentStep = useStore((s) => s.currentStep)

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <StepIndicator />
      <main className="flex-1 overflow-auto px-6 py-6">
        <div className="max-w-5xl mx-auto">
          {currentStep === 1 && <StepFocalQuestion />}
          {currentStep === 2 && <StepDrivingForces />}
          {currentStep === 3 && <StepEvaluation />}
          {currentStep === 4 && <StepSelectAxes />}
          {currentStep === 5 && <StepScenarios />}
        </div>
      </main>
    </div>
  )
}
