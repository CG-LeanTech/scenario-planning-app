import type { Axis, DrivingForce, FocalQuestion, Scenario } from '@/lib/types'

interface ExportData {
  focalQuestion: FocalQuestion
  drivingForces: DrivingForce[]
  xAxis: Axis
  yAxis: Axis
  scenarios: Scenario[]
}

export async function exportPDF(data: ExportData) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const W = 210
  const margin = 20
  const contentW = W - margin * 2
  let y = margin

  function addText(text: string, opts: { size?: number; bold?: boolean; color?: [number,number,number]; maxW?: number }) {
    doc.setFontSize(opts.size ?? 11)
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal')
    if (opts.color) doc.setTextColor(...opts.color)
    else doc.setTextColor(30, 30, 30)
    const lines = doc.splitTextToSize(text, opts.maxW ?? contentW)
    doc.text(lines, margin, y)
    y += (lines.length * (opts.size ?? 11) * 0.4) + 3
  }

  function addLine() {
    doc.setDrawColor(220, 220, 220)
    doc.line(margin, y, W - margin, y)
    y += 5
  }

  function checkPage(needed = 20) {
    if (y + needed > 280) { doc.addPage(); y = margin }
  }

  // Cover
  doc.setFillColor(37, 99, 235)
  doc.rect(0, 0, W, 50, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('Scenario Planning', margin, 22)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Basé sur la méthode Kahane', margin, 32)
  doc.setFontSize(9)
  doc.text(new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }), margin, 42)
  y = 62

  // Focal question
  addText('QUESTION FOCALE', { size: 9, bold: true, color: [100, 116, 139] })
  addText(data.focalQuestion.topic, { size: 16, bold: true })
  addText(`Horizon : ${data.focalQuestion.horizon} ans`, { size: 10, color: [100, 116, 139] })
  if (data.focalQuestion.context) {
    y += 2
    addText(data.focalQuestion.context, { size: 10, color: [75, 85, 99], maxW: contentW })
  }
  y += 4
  addLine()

  // Driving forces
  addText('FORCES MOTRICES', { size: 9, bold: true, color: [100, 116, 139] })
  y += 2
  for (const f of data.drivingForces) {
    checkPage(18)
    doc.setFillColor(248, 250, 252)
    doc.roundedRect(margin, y - 3, contentW, 14, 2, 2, 'F')
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 30, 30)
    doc.text(f.name, margin + 3, y + 4)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(`Impact: ${f.impact}/5  Incertitude: ${f.uncertainty}/5${f.category ? `  · ${f.category}` : ''}`, margin + 3, y + 10)
    y += 18
  }
  y += 2
  addLine()

  // Axes
  addText('AXES CLÉS', { size: 9, bold: true, color: [100, 116, 139] })
  y += 2
  checkPage(25)
  doc.setFillColor(239, 246, 255)
  doc.roundedRect(margin, y - 3, (contentW - 4) / 2, 22, 2, 2, 'F')
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(37, 99, 235)
  doc.text('Axe X', margin + 3, y + 4)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(10)
  doc.text(data.xAxis.force.name, margin + 3, y + 10)
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text(`← ${data.xAxis.negativePole}  ·  ${data.xAxis.positivePole} →`, margin + 3, y + 17)

  const x2 = margin + (contentW + 4) / 2
  doc.setFillColor(245, 243, 255)
  doc.roundedRect(x2, y - 3, (contentW - 4) / 2, 22, 2, 2, 'F')
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(124, 58, 237)
  doc.text('Axe Y', x2 + 3, y + 4)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(10)
  doc.text(data.yAxis.force.name, x2 + 3, y + 10)
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text(`↓ ${data.yAxis.negativePole}  ·  ${data.yAxis.positivePole} ↑`, x2 + 3, y + 17)
  y += 28
  addLine()

  // Scenarios
  addText('SCÉNARIOS', { size: 9, bold: true, color: [100, 116, 139] })
  y += 2

  const quadrantColors: Record<string, [number, number, number]> = {
    TR: [37, 99, 235],
    TL: [124, 58, 237],
    BR: [217, 119, 6],
    BL: [107, 114, 128],
  }

  for (const sc of data.scenarios) {
    checkPage(50)
    const color = quadrantColors[sc.quadrant] ?? [30, 30, 30]
    const xPole = sc.xDirection === 'positive' ? data.xAxis.positivePole : data.xAxis.negativePole
    const yPole = sc.yDirection === 'positive' ? data.yAxis.positivePole : data.yAxis.negativePole

    doc.setDrawColor(...color)
    doc.setLineWidth(0.5)
    doc.roundedRect(margin, y - 3, contentW, 8, 1, 1, 'S')
    doc.setFillColor(...color.map((c) => Math.min(255, c + 200)) as [number, number, number])
    doc.roundedRect(margin, y - 3, contentW, 8, 1, 1, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...color)
    doc.text(sc.name, margin + 3, y + 3)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text(`${xPole} · ${yPole}`, margin + 3, y + 8.5)
    y += 14

    if (sc.narrative) {
      const lines = doc.splitTextToSize(sc.narrative, contentW)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(50, 50, 50)
      const blockH = lines.length * 4 + 4
      checkPage(blockH)
      doc.text(lines, margin, y)
      y += blockH
    }
    y += 5
  }

  doc.save(`scenario-planning-${Date.now()}.pdf`)
}
