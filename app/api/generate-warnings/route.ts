import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import type { Axis, Scenario, FocalQuestion } from '@/lib/types'

interface Result { monitoring: string[]; actions: string[] }

function mockResult(xAxis: Axis, yAxis: Axis): Result {
  return {
    monitoring: [
      `${xAxis.force.name} trend indicators`,
      `${yAxis.force.name} evolution metrics`,
      'Key stakeholder sentiment shifts',
      'Regulatory & policy announcements',
      'Competitor strategic moves',
    ],
    actions: [
      'Build cross-scenario contingency plans',
      'Identify no-regret decisions valid in all scenarios',
      'Set up a quarterly scenario review cadence',
      'Brief key stakeholders on the 4 possible futures',
    ],
  }
}

export async function POST(req: NextRequest) {
  const { focalQuestion, xAxis, yAxis, scenarios }: {
    focalQuestion: FocalQuestion; xAxis: Axis; yAxis: Axis; scenarios: Scenario[]
  } = await req.json()

  const openaiKey = process.env.OPENAI_API_KEY
  if (!openaiKey) return NextResponse.json({ ...mockResult(xAxis, yAxis), aiUsed: false })

  try {
    const client = new OpenAI({ apiKey: openaiKey })

    const scenarioSummaries = scenarios.map((sc) => {
      const xPole = sc.xDirection === 'positive' ? xAxis.positivePole : xAxis.negativePole
      const yPole = sc.yDirection === 'positive' ? yAxis.positivePole : yAxis.negativePole
      return `- ${sc.name}: ${xPole} × ${yPole}${sc.narrative ? `\n  "${sc.narrative.slice(0, 200)}…"` : ''}`
    }).join('\n')

    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 800,
      messages: [
        {
          role: 'system',
          content: "You are an expert in strategic foresight (Adam Kahane's scenario planning method).",
        },
        {
          role: 'user',
          content: `Given these 4 scenarios for "${focalQuestion.topic}" (horizon: ${focalQuestion.horizon} years):

X axis — ${xAxis.force.name}: ${xAxis.negativePole} ↔ ${xAxis.positivePole}
Y axis — ${yAxis.force.name}: ${yAxis.negativePole} ↔ ${yAxis.positivePole}

Scenarios:
${scenarioSummaries}

Generate:
1. 5-8 concrete **monitoring signals** — specific, measurable indicators that will reveal which scenario is unfolding.
2. 4-6 **strategic actions** — decisions that make sense across multiple scenarios, or that prepare to pivot quickly.

Respond ONLY with valid JSON:
{"monitoring":["signal 1","signal 2",...],"actions":["action 1","action 2",...]}`,
        },
      ],
      response_format: { type: 'json_object' },
    })

    const parsed: Result = JSON.parse(completion.choices[0].message.content ?? '{}')
    return NextResponse.json({ ...parsed, aiUsed: true })
  } catch {
    return NextResponse.json({ ...mockResult(xAxis, yAxis), aiUsed: false })
  }
}
