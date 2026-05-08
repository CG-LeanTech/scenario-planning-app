import type { FocalQuestion, DrivingForce, Axis, Scenario, EarlyWarning } from '@/lib/types'

interface ExportData {
  focalQuestion: FocalQuestion
  drivingForces: DrivingForce[]
  xAxis: Axis
  yAxis: Axis
  scenarios: Scenario[]
  earlyWarnings?: EarlyWarning[]
}

function escape(v: string | number | undefined) {
  const s = String(v ?? '')
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

function row(...cells: (string | number | undefined)[]) {
  return cells.map(escape).join(',')
}

export function exportCSV(data: ExportData) {
  const { focalQuestion, drivingForces, xAxis, yAxis, scenarios, earlyWarnings = [] } = data
  const lines: string[] = []

  // ── Section 1: Focal Question ──────────────────────────────────────
  lines.push('FOCAL QUESTION')
  lines.push(row('Topic', focalQuestion.topic))
  lines.push(row('Time horizon', `${focalQuestion.horizon} years`))
  if (focalQuestion.context) lines.push(row('Context', focalQuestion.context))
  lines.push('')

  // ── Section 2: Driving Forces ──────────────────────────────────────
  lines.push('DRIVING FORCES')
  lines.push(row('Name', 'Category', 'Description', 'Impact (1-5)', 'Uncertainty (1-5)', 'Score'))
  const sorted = [...drivingForces].sort(
    (a, b) => (b.impact + b.uncertainty) - (a.impact + a.uncertainty)
  )
  for (const f of sorted) {
    lines.push(row(f.name, f.category ?? '', f.description, f.impact, f.uncertainty, ((f.impact + f.uncertainty) / 2).toFixed(1)))
  }
  lines.push('')

  // ── Section 3: Key Axes ────────────────────────────────────────────
  lines.push('KEY AXES')
  lines.push(row('Axis', 'Force', 'Positive pole', 'Negative pole'))
  lines.push(row('X →', xAxis.force.name, xAxis.positivePole, xAxis.negativePole))
  lines.push(row('Y ↑', yAxis.force.name, yAxis.positivePole, yAxis.negativePole))
  lines.push('')

  // ── Section 4: Scenarios ───────────────────────────────────────────
  lines.push('SCENARIOS')
  lines.push(row('Name', 'Quadrant', `${xAxis.force.name} (X)`, `${yAxis.force.name} (Y)`, 'Narrative'))
  const quadrantOrder = ['TR', 'TL', 'BR', 'BL']
  const ordered = [...scenarios].sort(
    (a, b) => quadrantOrder.indexOf(a.quadrant) - quadrantOrder.indexOf(b.quadrant)
  )
  for (const sc of ordered) {
    const xPole = sc.xDirection === 'positive' ? xAxis.positivePole : xAxis.negativePole
    const yPole = sc.yDirection === 'positive' ? yAxis.positivePole : yAxis.negativePole
    lines.push(row(sc.name, sc.quadrant, xPole, yPole, sc.narrative))
  }
  lines.push('')

  // ── Section 5: Early Warning Signals ──────────────────────────────
  if (earlyWarnings.length > 0) {
    lines.push('EARLY WARNING SIGNALS')

    const monitoring = earlyWarnings.filter((w) => w.type === 'monitoring')
    if (monitoring.length > 0) {
      lines.push(row('Monitoring'))
      for (const w of monitoring) lines.push(row('', w.text))
      lines.push('')
    }

    const actions = earlyWarnings.filter((w) => w.type === 'action')
    if (actions.length > 0) {
      lines.push(row('Actions to take'))
      for (const w of actions) lines.push(row('', w.text))
    }
  }

  // ── Trigger download ───────────────────────────────────────────────
  const csv = lines.join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `scenario-planning-${focalQuestion.topic.slice(0, 30).replace(/\s+/g, '-').toLowerCase()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
