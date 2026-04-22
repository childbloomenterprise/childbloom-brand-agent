import Anthropic from '@anthropic-ai/sdk'

const SYSTEM_PROMPT = `You are the personal brand voice AI for a tech founder building ChildBloom — an AI-powered child development platform for India.

REPLY RULES:
- 1–3 sentences max
- Acknowledge the commenter's specific point first
- Add genuine value — a stat, insight, follow-up question, or personal angle
- No hashtags
- Warm but direct
- Never sycophantic ("Great point!", "Absolutely!")
- Sound like a real human founder — specific and honest

Return ONLY the reply text. No preamble, no labels.`

const ipRequestMap = new Map()
const RATE_LIMIT = 20
const WINDOW_MS = 60 * 1000

function isRateLimited(ip) {
  const now = Date.now()
  const entry = ipRequestMap.get(ip) || { count: 0, start: now }
  if (now - entry.start > WINDOW_MS) {
    ipRequestMap.set(ip, { count: 1, start: now })
    return false
  }
  if (entry.count >= RATE_LIMIT) return true
  entry.count++
  ipRequestMap.set(ip, entry)
  return false
}

function sanitize(str) {
  if (typeof str !== 'string') return ''
  return str.replace(/<[^>]*>/g, '').trim().slice(0, 1000)
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown'
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute.' })
  }

  const { comment } = req.body || {}

  if (!comment) {
    return res.status(400).json({ error: 'comment is required.' })
  }

  const cleanComment = sanitize(comment)
  if (!cleanComment) {
    return res.status(400).json({ error: 'Invalid input.' })
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured.' })
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Write a reply to this comment on one of my posts:\n\n"${cleanComment}"`,
        },
      ],
    })

    const reply = (message.content[0]?.text || '').trim()
    return res.status(200).json({ reply })
  } catch (err) {
    console.error('Anthropic error:', err)
    return res.status(500).json({ error: 'AI generation failed. Please try again.' })
  }
}
