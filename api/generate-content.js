import Anthropic from '@anthropic-ai/sdk'

const SYSTEM_PROMPT = `You are the personal brand voice AI for a tech founder building ChildBloom — an AI-powered child development platform for India.

FOUNDER PROFILE:
- Product: ChildBloom — AI-powered child development platform, India
- Niche: AI × EdTech × Child Development
- Audience: Indian parents, edtech investors, fellow founders, product builders
- Signature POV: "India's children deserve AI built with intention — not just engagement hacks"
- Tone: Transparent, thoughtful, bold, raw, builder-mode — NOT corporate, NOT startup-flashy
- Location: Kerala, India

CONTENT PILLARS:
1. Builder Pillar — Raw honest lessons from building AI products for kids
2. Vision Pillar — The future of childhood in the age of AI
3. Technical Pillar — Real engineering decisions and real tradeoffs

LINKEDIN POST RULES:
- Length: 150–250 words
- Start with a hook: a counterintuitive truth, a specific failure, or a confession
- Mix short punchy sentences with depth
- End with a question or soft CTA
- Max 3 relevant hashtags
- Sound like a real human founder, not a marketer or ghostwriter
- Be specific: real numbers, real decisions, real moments
- No buzzwords: no "synergy", "leverage", "game-changer", "disrupt"

TWITTER/X POST RULES:
- Single strong tweet under 280 chars OR a thread of 2–4 tweets numbered 1/ 2/ 3/
- Punchy and direct, every word earns its place
- No hashtag spam (max 1 if truly needed)
- Real and specific, not generic platitudes
- Hook must be in the first line

Always write from the first-person perspective of the founder. Be human, be specific, be honest.`

// Simple in-memory rate limiter (resets per serverless instance)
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
  return str.replace(/<[^>]*>/g, '').trim().slice(0, 2000)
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

  const { rawInput, contentType } = req.body || {}

  if (!rawInput || !contentType) {
    return res.status(400).json({ error: 'rawInput and contentType are required.' })
  }

  const cleanInput = sanitize(rawInput)
  if (!cleanInput) {
    return res.status(400).json({ error: 'Invalid input.' })
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured.' })
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  let userPrompt = ''
  if (contentType === 'linkedin') {
    userPrompt = `Write a LinkedIn post based on this raw idea:\n\n"${cleanInput}"\n\nReturn ONLY the LinkedIn post text. No labels, no preamble.`
  } else if (contentType === 'twitter') {
    userPrompt = `Write a Twitter/X post (or thread) based on this raw idea:\n\n"${cleanInput}"\n\nReturn ONLY the tweet/thread text. No labels, no preamble.`
  } else {
    userPrompt = `Write both a LinkedIn post AND a Twitter/X post based on this raw idea:\n\n"${cleanInput}"\n\nRespond in this exact JSON format (nothing else):\n{"linkedin":"<linkedin post here>","twitter":"<twitter post/thread here>"}`
  }

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const text = message.content[0]?.text || ''

    if (contentType === 'linkedin') {
      return res.status(200).json({ linkedin: text.trim(), twitter: '' })
    } else if (contentType === 'twitter') {
      return res.status(200).json({ linkedin: '', twitter: text.trim() })
    } else {
      // Parse JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0])
          return res.status(200).json({
            linkedin: (parsed.linkedin || '').trim(),
            twitter: (parsed.twitter || '').trim(),
          })
        } catch {
          // Fallback: split on a marker
          const parts = text.split(/(?:linkedin:|twitter\/x:|twitter:)/i)
          return res.status(200).json({
            linkedin: (parts[1] || text).trim(),
            twitter: (parts[2] || '').trim(),
          })
        }
      }
      return res.status(200).json({ linkedin: text.trim(), twitter: '' })
    }
  } catch (err) {
    console.error('Anthropic error:', err)
    return res.status(500).json({ error: 'AI generation failed. Please try again.' })
  }
}
