import type { Axis, DrivingForce, FocalQuestion, Scenario } from '@/lib/types'

interface ExportData {
  focalQuestion: FocalQuestion
  drivingForces: DrivingForce[]
  xAxis: Axis
  yAxis: Axis
  scenarios: Scenario[]
}

const SCENARIO_COLORS = {
  TR: { fill: 'DBEAFE', accent: '2563EB', text: '1E3A8A' },
  TL: { fill: 'EDE9FE', accent: '7C3AED', text: '4C1D95' },
  BR: { fill: 'FEF3C7', accent: 'D97706', text: '78350F' },
  BL: { fill: 'F3F4F6', accent: '6B7280', text: '374151' },
}

export async function exportPPTX(data: ExportData) {
  const pptxgen = (await import('pptxgenjs')).default
  const prs = new pptxgen()

  prs.layout = 'LAYOUT_WIDE'
  prs.author = 'Scenario Planning App'
  prs.subject = data.focalQuestion.topic

  // Slide 1: Cover
  const cover = prs.addSlide()
  cover.background = { color: '1E3A8A' }
  cover.addText('Scenario Planning', {
    x: 0.5, y: 1.5, w: 12, h: 1.2,
    fontSize: 40, bold: true, color: 'FFFFFF', fontFace: 'Calibri',
  })
  cover.addText(data.focalQuestion.topic, {
    x: 0.5, y: 2.9, w: 12, h: 0.8,
    fontSize: 22, color: 'BFDBFE', fontFace: 'Calibri',
  })
  cover.addText(`Horizon ${data.focalQuestion.horizon} ans  ·  ${new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })}`, {
    x: 0.5, y: 3.9, w: 12, h: 0.4,
    fontSize: 13, color: '93C5FD', fontFace: 'Calibri',
  })
  cover.addText('Méthode Kahane — Transformative Scenario Planning', {
    x: 0.5, y: 6.5, w: 12, h: 0.3,
    fontSize: 10, color: '6B7280', fontFace: 'Calibri', italic: true,
  })

  // Slide 2: Focal question
  const fq = prs.addSlide()
  fq.background = { color: 'F8F7F4' }
  fq.addText('QUESTION FOCALE', {
    x: 0.6, y: 0.4, w: 12, h: 0.4,
    fontSize: 10, bold: true, color: '6B7280', fontFace: 'Calibri',
  })
  fq.addText(data.focalQuestion.topic, {
    x: 0.6, y: 1.0, w: 12, h: 1.5,
    fontSize: 26, bold: true, color: '1A1A2E', fontFace: 'Calibri',
  })
  fq.addText(`Horizon temporel : ${data.focalQuestion.horizon} ans`, {
    x: 0.6, y: 2.6, w: 8, h: 0.4,
    fontSize: 13, color: '2563EB', fontFace: 'Calibri',
  })
  if (data.focalQuestion.context) {
    fq.addText(data.focalQuestion.context, {
      x: 0.6, y: 3.2, w: 12, h: 3,
      fontSize: 13, color: '374151', fontFace: 'Calibri',
    })
  }

  // Slide 3: Driving forces (two columns)
  const forces = prs.addSlide()
  forces.background = { color: 'F8F7F4' }
  forces.addText('FORCES MOTRICES', {
    x: 0.6, y: 0.4, w: 12, h: 0.4,
    fontSize: 10, bold: true, color: '6B7280', fontFace: 'Calibri',
  })
  forces.addText(`${data.drivingForces.length} forces identifiées`, {
    x: 0.6, y: 0.9, w: 12, h: 0.5,
    fontSize: 18, bold: true, color: '1A1A2E', fontFace: 'Calibri',
  })

  const cols = [data.drivingForces.slice(0, Math.ceil(data.drivingForces.length / 2)), data.drivingForces.slice(Math.ceil(data.drivingForces.length / 2))]
  cols.forEach((col, ci) => {
    const xOff = ci === 0 ? 0.6 : 7.0
    col.forEach((f, fi) => {
      const yOff = 1.8 + fi * 0.9
      forces.addText(`• ${f.name}`, {
        x: xOff, y: yOff, w: 6, h: 0.4,
        fontSize: 12, bold: true, color: '1A1A2E', fontFace: 'Calibri',
      })
      forces.addText(`Impact ${f.impact}/5  ·  Incertitude ${f.uncertainty}/5`, {
        x: xOff, y: yOff + 0.38, w: 6, h: 0.3,
        fontSize: 9, color: '6B7280', fontFace: 'Calibri',
      })
    })
  })

  // Slide 4: Axes
  const axes = prs.addSlide()
  axes.background = { color: 'F8F7F4' }
  axes.addText('LES 2 AXES CLÉS', {
    x: 0.6, y: 0.4, w: 12, h: 0.4,
    fontSize: 10, bold: true, color: '6B7280', fontFace: 'Calibri',
  })
  // X axis box
  axes.addShape('roundRect', {
    x: 0.6, y: 1.1, w: 5.8, h: 2.8,
    fill: { color: 'DBEAFE' }, line: { color: '93C5FD', width: 1 },
    rectRadius: 0.1,
  })
  axes.addText('AXE X', { x: 0.9, y: 1.3, w: 5, h: 0.4, fontSize: 10, bold: true, color: '2563EB', fontFace: 'Calibri' })
  axes.addText(data.xAxis.force.name, { x: 0.9, y: 1.8, w: 5, h: 0.6, fontSize: 18, bold: true, color: '1E3A8A', fontFace: 'Calibri' })
  axes.addText(`← ${data.xAxis.negativePole}`, { x: 0.9, y: 2.6, w: 5, h: 0.4, fontSize: 11, color: '2563EB', fontFace: 'Calibri' })
  axes.addText(`${data.xAxis.positivePole} →`, { x: 0.9, y: 3.1, w: 5, h: 0.4, fontSize: 11, color: '2563EB', fontFace: 'Calibri' })
  // Y axis box
  axes.addShape('roundRect', {
    x: 6.9, y: 1.1, w: 5.8, h: 2.8,
    fill: { color: 'EDE9FE' }, line: { color: 'C4B5FD', width: 1 },
    rectRadius: 0.1,
  })
  axes.addText('AXE Y', { x: 7.2, y: 1.3, w: 5, h: 0.4, fontSize: 10, bold: true, color: '7C3AED', fontFace: 'Calibri' })
  axes.addText(data.yAxis.force.name, { x: 7.2, y: 1.8, w: 5, h: 0.6, fontSize: 18, bold: true, color: '4C1D95', fontFace: 'Calibri' })
  axes.addText(`↓ ${data.yAxis.negativePole}`, { x: 7.2, y: 2.6, w: 5, h: 0.4, fontSize: 11, color: '7C3AED', fontFace: 'Calibri' })
  axes.addText(`${data.yAxis.positivePole} ↑`, { x: 7.2, y: 3.1, w: 5, h: 0.4, fontSize: 11, color: '7C3AED', fontFace: 'Calibri' })

  // Slide 5: 2×2 matrix overview
  const matrix = prs.addSlide()
  matrix.background = { color: 'F8F7F4' }
  matrix.addText('LA MATRICE 2×2', {
    x: 0.6, y: 0.2, w: 12, h: 0.4,
    fontSize: 10, bold: true, color: '6B7280', fontFace: 'Calibri',
  })
  // Y axis label (vertical)
  matrix.addText(`↑ ${data.yAxis.positivePole}`, { x: 0, y: 1.0, w: 1, h: 0.3, fontSize: 9, color: '7C3AED', fontFace: 'Calibri', rotate: 270 })
  matrix.addText(data.yAxis.force.name, { x: 0, y: 2.5, w: 1, h: 0.5, fontSize: 9, bold: true, color: '7C3AED', fontFace: 'Calibri', rotate: 270 })
  matrix.addText(`${data.yAxis.negativePole} ↓`, { x: 0, y: 5.0, w: 1, h: 0.3, fontSize: 9, color: '7C3AED', fontFace: 'Calibri', rotate: 270 })
  // X axis label
  matrix.addText(`← ${data.xAxis.negativePole}`, { x: 1.2, y: 6.8, w: 3, h: 0.3, fontSize: 9, color: '2563EB', fontFace: 'Calibri' })
  matrix.addText(data.xAxis.force.name, { x: 5.5, y: 6.8, w: 2, h: 0.3, fontSize: 9, bold: true, color: '2563EB', fontFace: 'Calibri', align: 'center' })
  matrix.addText(`${data.xAxis.positivePole} →`, { x: 9, y: 6.8, w: 3.5, h: 0.3, fontSize: 9, color: '2563EB', fontFace: 'Calibri' })

  const positions = { TR: [6.6, 0.8], TL: [1.2, 0.8], BR: [6.6, 3.8], BL: [1.2, 3.8] }
  for (const sc of data.scenarios) {
    const colors = SCENARIO_COLORS[sc.quadrant as keyof typeof SCENARIO_COLORS]
    const [qx, qy] = positions[sc.quadrant as keyof typeof positions]
    matrix.addShape('roundRect', {
      x: qx, y: qy, w: 5.8, h: 2.8,
      fill: { color: colors.fill }, line: { color: colors.accent, width: 1 },
      rectRadius: 0.08,
    })
    const xPole = sc.xDirection === 'positive' ? data.xAxis.positivePole : data.xAxis.negativePole
    const yPole = sc.yDirection === 'positive' ? data.yAxis.positivePole : data.yAxis.negativePole
    matrix.addText(`${xPole} · ${yPole}`, { x: qx + 0.15, y: qy + 0.15, w: 5.5, h: 0.3, fontSize: 8, color: colors.accent, fontFace: 'Calibri' })
    matrix.addText(sc.name, { x: qx + 0.15, y: qy + 0.5, w: 5.5, h: 0.6, fontSize: 16, bold: true, color: colors.text, fontFace: 'Calibri' })
    if (sc.narrative) {
      matrix.addText(sc.narrative.slice(0, 200) + (sc.narrative.length > 200 ? '…' : ''), {
        x: qx + 0.15, y: qy + 1.2, w: 5.5, h: 1.5,
        fontSize: 9, color: '374151', fontFace: 'Calibri',
      })
    }
  }

  // Individual scenario slides
  for (const sc of data.scenarios) {
    const colors = SCENARIO_COLORS[sc.quadrant as keyof typeof SCENARIO_COLORS]
    const slide = prs.addSlide()
    slide.background = { color: colors.fill }
    const xPole = sc.xDirection === 'positive' ? data.xAxis.positivePole : data.xAxis.negativePole
    const yPole = sc.yDirection === 'positive' ? data.yAxis.positivePole : data.yAxis.negativePole
    slide.addText(`${xPole} · ${yPole}`, {
      x: 0.6, y: 0.5, w: 12, h: 0.4,
      fontSize: 11, color: colors.accent, fontFace: 'Calibri',
    })
    slide.addText(sc.name, {
      x: 0.6, y: 1.0, w: 12, h: 1.0,
      fontSize: 32, bold: true, color: colors.text, fontFace: 'Calibri',
    })
    if (sc.narrative) {
      slide.addText(sc.narrative, {
        x: 0.6, y: 2.2, w: 12, h: 4.5,
        fontSize: 15, color: '374151', fontFace: 'Calibri', paraSpaceAfter: 4,
      })
    }
  }

  await prs.writeFile({ fileName: `scenario-planning-${Date.now()}.pptx` })
}
