import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import type { FocalQuestion } from '@/lib/types'

const mockForces = (topic: string) => [
  { name: 'Digital transition', description: `The acceleration of digitalisation is redefining practices around ${topic}. New technologies are transforming established models and creating new forms of organisation.`, category: 'Technological' },
  { name: 'Climate change', description: `Environmental constraints and decarbonisation targets directly influence ${topic}. Climate policies and extreme weather events are creating growing pressure.`, category: 'Environmental' },
  { name: 'Demographic shifts', description: `An ageing population and new generations are transforming needs around ${topic}. Migration and population dynamics are reshaping markets.`, category: 'Social' },
  { name: 'Geopolitical instability', description: `International tensions and shifting alliances create major uncertainties. Trade conflicts and regional crises impact ${topic}.`, category: 'Political' },
  { name: 'Rising inequalities', description: `Widening social and economic divides create pressures on ${topic}. Wealth concentration and unequal access to resources undermine cohesion.`, category: 'Economic' },
  { name: 'Artificial intelligence', description: `Generative AI and autonomous systems are transforming capabilities and roles related to ${topic}. Productivity gains coexist with deep disruption.`, category: 'Technological' },
  { name: 'Institutional trust crisis', description: `Eroding trust in public and private institutions weakens governance. Citizen movements and disinformation are reshaping legitimacy dynamics.`, category: 'Social' },
  { name: 'Resource scarcity', description: `The depletion of natural resources (water, energy, raw materials) creates tensions and supply chain risks related to ${topic}.`, category: 'Environmental' },
]

export async function POST(req: NextRequest) {
  const { focalQuestion }: { focalQuestion: FocalQuestion } = await req.json()
  const openaiKey = process.env.OPENAI_API_KEY
  const tavilyKey = process.env.TAVILY_API_KEY

  if (!openaiKey) {
    return NextResponse.json({ forces: mockForces(focalQuestion.topic), aiUsed: false })
  }

  try {
    let searchContext = ''
    if (tavilyKey) {
      const searchRes = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: tavilyKey,
          query: `major trends uncertainties ${focalQuestion.topic} ${focalQuestion.horizon} year horizon futures`,
          search_depth: 'advanced',
          max_results: 8,
          include_answer: true,
        }),
      })
      const data = await searchRes.json()
      searchContext = data.answer || (data.results ?? []).map((r: { content: string }) => r.content).slice(0, 4).join('\n\n')
    }

    const client = new OpenAI({ apiKey: openaiKey })

    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 2000,
      messages: [
        {
          role: 'system',
          content: 'You are an expert in strategic foresight and scenario planning (Kahane method). You identify key driving forces that will shape a domain over the long term.',
        },
        {
          role: 'user',
          content: `Focal issue: "${focalQuestion.topic}"
Time horizon: ${focalQuestion.horizon} years
Context: ${focalQuestion.context || 'Not specified'}
${searchContext ? `\nRecent research:\n${searchContext}` : ''}

Identify 6 to 8 major driving forces. For each force:
- A short name (3-5 words)
- A description of 2-3 sentences on its potential impact
- A category — must be exactly one of: Social, Technological, Economic, Environmental, Political

Reply ONLY with valid JSON:
{"forces":[{"name":"...","description":"...","category":"..."}]}`,
        },
      ],
      response_format: { type: 'json_object' },
    })

    const text = completion.choices[0].message.content ?? ''
    const parsed = JSON.parse(text)
    return NextResponse.json({ forces: parsed.forces, aiUsed: true })
  } catch {
    return NextResponse.json({ forces: mockForces(focalQuestion.topic), aiUsed: false })
  }
}
