'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { DrivingForce, Axis, Scenario, InputMode, EvaluationMode, FocalQuestion, QuadrantKey, EarlyWarning, SignalType } from './types'

interface SessionData {
  currentStep: number
  inputMode: InputMode
  evaluationMode: EvaluationMode
  focalQuestion: FocalQuestion
  drivingForces: DrivingForce[]
  xAxis: Axis | null
  yAxis: Axis | null
  scenarios: Scenario[]
  earlyWarnings: EarlyWarning[]
}

interface StoreActions {
  setCurrentStep: (step: number) => void
  setInputMode: (mode: InputMode) => void
  setEvaluationMode: (mode: EvaluationMode) => void
  updateFocalQuestion: (updates: Partial<FocalQuestion>) => void
  addDrivingForce: (force: Omit<DrivingForce, 'id'>) => void
  updateDrivingForce: (id: string, updates: Partial<Omit<DrivingForce, 'id'>>) => void
  removeDrivingForce: (id: string) => void
  setDrivingForces: (forces: Omit<DrivingForce, 'id'>[]) => void
  setXAxis: (axis: Axis | null) => void
  setYAxis: (axis: Axis | null) => void
  initScenarios: () => void
  updateScenario: (id: string, updates: Partial<Scenario>) => void
  addEarlyWarning: (type: SignalType, text: string) => void
  updateEarlyWarning: (id: string, text: string) => void
  removeEarlyWarning: (id: string) => void
  reset: () => void
}

type Store = SessionData & StoreActions

const DEFAULT_STATE: SessionData = {
  currentStep: 1,
  inputMode: 'ai',
  evaluationMode: 'matrix',
  focalQuestion: { topic: '', horizon: '10', context: '' },
  drivingForces: [],
  xAxis: null,
  yAxis: null,
  scenarios: [],
  earlyWarnings: [],
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      setCurrentStep: (step) => set({ currentStep: step }),
      setInputMode: (mode) => set({ inputMode: mode }),
      setEvaluationMode: (mode) => set({ evaluationMode: mode }),

      updateFocalQuestion: (updates) =>
        set((s) => ({ focalQuestion: { ...s.focalQuestion, ...updates } })),

      addDrivingForce: (force) =>
        set((s) => ({
          drivingForces: [...s.drivingForces, { ...force, id: uuidv4() }],
        })),

      updateDrivingForce: (id, updates) =>
        set((s) => ({
          drivingForces: s.drivingForces.map((f) =>
            f.id === id ? { ...f, ...updates } : f
          ),
        })),

      removeDrivingForce: (id) =>
        set((s) => ({
          drivingForces: s.drivingForces.filter((f) => f.id !== id),
        })),

      setDrivingForces: (forces) =>
        set({ drivingForces: forces.map((f) => ({ ...f, id: uuidv4(), impact: f.impact ?? 3, uncertainty: f.uncertainty ?? 3 })) }),

      setXAxis: (axis) => set({ xAxis: axis }),
      setYAxis: (axis) => set({ yAxis: axis }),

      initScenarios: () => {
        const { xAxis, yAxis } = get()
        if (!xAxis || !yAxis) return

        const quadrants: Array<{
          quadrant: QuadrantKey
          xDirection: 'positive' | 'negative'
          yDirection: 'positive' | 'negative'
          defaultName: string
        }> = [
          { quadrant: 'TR', xDirection: 'positive', yDirection: 'positive', defaultName: 'Scenario A' },
          { quadrant: 'TL', xDirection: 'negative', yDirection: 'positive', defaultName: 'Scenario B' },
          { quadrant: 'BR', xDirection: 'positive', yDirection: 'negative', defaultName: 'Scenario C' },
          { quadrant: 'BL', xDirection: 'negative', yDirection: 'negative', defaultName: 'Scenario D' },
        ]

        set({
          scenarios: quadrants.map(({ quadrant, xDirection, yDirection, defaultName }) => ({
            id: uuidv4(),
            quadrant,
            name: defaultName,
            xDirection,
            yDirection,
            narrative: '',
          })),
        })
      },

      updateScenario: (id, updates) =>
        set((s) => ({
          scenarios: s.scenarios.map((sc) =>
            sc.id === id ? { ...sc, ...updates } : sc
          ),
        })),

      addEarlyWarning: (type, text) =>
        set((s) => ({
          earlyWarnings: [...s.earlyWarnings, { id: uuidv4(), type, text }],
        })),

      updateEarlyWarning: (id, text) =>
        set((s) => ({
          earlyWarnings: s.earlyWarnings.map((w) => w.id === id ? { ...w, text } : w),
        })),

      removeEarlyWarning: (id) =>
        set((s) => ({
          earlyWarnings: s.earlyWarnings.filter((w) => w.id !== id),
        })),

      reset: () => set(DEFAULT_STATE),
    }),
    { name: 'scenario-planning-session' }
  )
)
