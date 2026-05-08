import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import type { Axis, Scenario, FocalQuestion } from '@/lib/types'

function mockResult(sc: Scenario, xAxis: Axis, yAxis: Axis): { title: string; narrative: string } {
  const xPole = sc.xDirection === 'positive' ? xAxis.positivePole : xAxis.negativePole
  const yPole = sc.yDirection === 'positive' ? yAxis.positivePole : yAxis.negativePole
  const titles: Record<string, string> = {
    TR: 'The Best of Both Worlds',
    TL: 'Navigating Uncharted Waters',
    BR: 'Racing Against the Clock',
    BL: 'Holding the Line',
  }
  return {
    title: titles[sc.quadrant] ?? sc.name,
    narrative: `In this scenario, the world is defined by "${xPole}" on the ${xAxis.force.name} dimension and "${yPole}" on the ${yAxis.force.name} dimension.\n\nStakeholders face deep transformations that redefine established balances. Decision-makers must navigate between new opportunities and emerging risks specific to this configuration.\n\nThis scenario calls for a rethinking of current strategies and an anticipation of potential disruptions.`,
  }
}

export async function POST(req: NextRequest) {
  const { focalQuestion, xAxis, yAxis, scenarios }: {
    focalQuestion: FocalQuestion; xAxis: Axis; yAxis: Axis; scenarios: Scenario[]
  } = await req.json()

  const openaiKey = process.env.OPENAI_API_KEY

  if (!openaiKey) {
    const results = Object.fromEntries(scenarios.map((sc) => [sc.id, mockResult(sc, xAxis, yAxis)]))
    return NextResponse.json({ results, aiUsed: false })
  }

  try {
    const client = new OpenAI({ apiKey: openaiKey })
    const results: Record<string, { title: string; narrative: string }> = {}

    for (const sc of scenarios) {
      const xPole = sc.xDirection === 'positive' ? xAxis.positivePole : xAxis.negativePole
      const yPole = sc.yDirection === 'positive' ? yAxis.positivePole : yAxis.negativePole

      const completion = await client.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 600,
        messages: [
          {
            role: 'system',
            content: 'You are an expert in strategic foresight and scenario planning (Adam Kahane method). You write vivid, concrete scenario narratives.',
          },
          {
            role: 'user',
            content: `Generate a scenario for this planning exercise.

Focal question: "${focalQuestion.topic}" — horizon: ${focalQuestion.horizon} years
Context: ${focalQuestion.context || 'Not specified'}

X axis (${xAxis.force.name}): in this scenario → "${xPole}"
Y axis (${yAxis.force.name}): in this scenario → "${yPole}"

Your response must be valid JSON:
{
  "title": "<a short, evocative 4-7 word title that captures the spirit of this scenario — memorable, action-oriented, like a headline>",
  "narrative": "<180-220 words in prospective present tense (as if this future has arrived). Cover: 1) general context of this world, 2) concrete implications for stakeholders, 3) characteristic tensions or opportunities>"
}`,
          },
        ],
        response_format: { type: 'json_object' },
      })

      const text = completion.choices[0].message.content ?? ''
      const parsed = JSON.parse(text)
      results[sc.id] = { title: parsed.title ?? sc.name, narrative: parsed.narrative ?? '' }
    }

    return NextResponse.json({ results, aiUsed: true })
  } catch {
    const results = Object.fromEntries(scenarios.map((sc) => [sc.id, mockResult(sc, xAxis, yAxis)]))
    return NextResponse.json({ results, aiUsed: false })
  }
}
