export type EvaluationMode = 'matrix' | 'vote'
export type InputMode = 'ai' | 'manual'

export interface FocalQuestion {
  topic: string
  horizon: string
  context: string
}

export interface DrivingForce {
  id: string
  name: string
  description: string
  impact: number      // 1–5
  uncertainty: number // 1–5
  category?: string
}

export interface Axis {
  force: DrivingForce
  positivePole: string
  negativePole: string
}

export type QuadrantKey = 'TL' | 'TR' | 'BL' | 'BR'

export type SignalType = 'monitoring' | 'action'

export interface EarlyWarning {
  id: string
  type: SignalType
  text: string
}

export interface Scenario {
  id: string
  quadrant: QuadrantKey
  name: string
  xDirection: 'positive' | 'negative'
  yDirection: 'positive' | 'negative'
  narrative: string
}
