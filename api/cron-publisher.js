import Anthropic from '@anthropic-ai/sdk'
import { TwitterApi } from 'twitter-api-v2'
import { Redis } from '@upstash/redis'
import { v4 as uuidv4 } from 'uuid'

// IST = UTC + 5:30
function getISTHour() {
  const now = new Date()
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000
  const istMs = utcMs + 5.5 * 3600000
  return new Date(istMs).getHours()
}

function getISTDateStr() {
  const now = new Date()
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000
  const ist = new Date(utcMs + 5.5 * 3600000)
  return `${ist.getMonth() + 1}-${ist.getDate()}` // "4-22" for Apr 22
}

// Launch schedule — Apr 22–28 2026
const LAUNCH_THEMES = {
  '4-22': { theme: 'The Announcement', prompt: 'Write a Twitter/X post announcing ChildBloom publicly for the first time. This is the moment we go live. Make it bold, personal, and real — not a press release. The founder is a builder from Kerala building AI for Indian children.' },
  '4-23': { theme: 'The Problem', prompt: "Write a Twitter/X post about why existing edtech fails India's children. Be specific, be critical, and back it with something real. Don't hold back." },
  '4-24': { theme: 'The Builder', prompt: 'Write a raw behind-the-scenes Twitter/X post about what building ChildBloom actually looks like day to day — the unglamorous parts, the real decisions, the doubts.' },
  '4-25': { theme: 'Social Proof', prompt: 'Write a Twitter/X post sharing early user reactions or the problem ChildBloom is solving for real families. Use specific details. Make it human.' },
  '4-27': { theme: 'The Countdown', prompt: 'Write a Twitter/X countdown post — 24 hours to something big. Build tension. Be honest about nerves and excitement.' },
  '4-28': { theme: 'LAUNCH DAY', prompt: "Write a Twitter/X post for ChildBloom's launch day. This is the big moment. Make it feel earned, not hyped. Share the story behind getting here." },
}

const CONTENT_PILLARS = [
  {
    name: 'Builder',
    prompt: 'Write a Twitter/X post sharing a raw honest lesson from building ChildBloom — an AI product for children in India. Make it specific: a real decision, a real mistake, a real win.',
  },
  {
    name: 'Vision',
    prompt: 'Write a Twitter/X post about the future of childhood in the age of AI — from the perspective of a founder building for Indian children. Be bold and specific, not generic.',
  },
  {
    name: 'Technical',
    prompt: 'Write a Twitter/X post about a real engineering decision or tradeoff made while building ChildBloom. Explain it simply but with depth. Founders and engineers are the audience.',
  },
]

const SYSTEM_PROMPT = `You are the personal brand voice for a tech founder building ChildBloom — an AI-powered child development platform for India.

Tone: Transparent, thoughtful, bold, raw, builder-mode. NOT corporate, NOT startup-flashy.
Location: Kerala, India.
Audience: Indian parents, edtech investors, fellow founders, product builders.
Signature POV: "India's children deserve AI built with intention — not just engagement hacks."

TWITTER/X RULES:
- Single strong tweet under 280 chars OR a thread of 2–4 tweets numbered 1/ 2/ 3/
- Punchy and direct, every word earns its place
- No hashtag spam (max 1 only if essential)
- Real and specific, not generic platitudes
- Hook must be in the first line
- Write in first person as the founder

Return ONLY the tweet or thread text. No preamble, no labels, no explanation.`

function parseContent(content) {
  const trimmed = content.trim()
  if (/^1\//.test(trimmed) || /\n\s*\d+\//.test(trimmed)) {
    const tweets = trimmed
      .split(/\n(?=\d+\/)/)
      .map((t) => t.replace(/^\d+\/\s*/, '').trim())
      .filter(Boolean)
    return { isThread: tweets.length > 1, tweets }
  }
  return { isThread: false, tweets: [trimmed] }
}

export default async function handler(req, res) {
  // Protect endpoint — only GitHub Actions (or manual trigger with secret) can call this
  const authHeader = req.headers['authorization'] || ''
  const token = authHeader.replace('Bearer ', '')
  if (!process.env.CRON_SECRET || token !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  // Only post during 7 AM – 9 PM IST
  const istHour = getISTHour()
  if (istHour < 7 || istHour >= 21) {
    return res.status(200).json({
      skipped: true,
      reason: `Outside posting hours (IST ${istHour}:00 — only posting 7 AM–9 PM IST)`,
    })
  }

  // Check required env vars
  const requiredVars = [
    'ANTHROPIC_API_KEY',
    'TWITTER_API_KEY', 'TWITTER_API_SECRET',
    'TWITTER_ACCESS_TOKEN', 'TWITTER_ACCESS_TOKEN_SECRET',
    'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN',
  ]
  const missing = requiredVars.filter((k) => !process.env[k])
  if (missing.length) {
    return res.status(500).json({ error: `Missing env vars: ${missing.join(', ')}` })
  }

  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  })

  // Check if we already posted in the last 90 minutes (prevent duplicate cron runs)
  const lastPostedAt = await redis.get('posts:last_posted_at')
  if (lastPostedAt) {
    const minsSince = (Date.now() - new Date(lastPostedAt).getTime()) / 60000
    if (minsSince < 90) {
      return res.status(200).json({
        skipped: true,
        reason: `Posted ${Math.round(minsSince)} mins ago — too soon`,
      })
    }
  }

  // Determine what to post
  const dateKey = getISTDateStr()
  const launchTheme = LAUNCH_THEMES[dateKey]

  // Rotate pillars using Redis counter
  let pillarIndex = parseInt((await redis.get('posts:pillar_index')) || '0', 10)
  const pillar = CONTENT_PILLARS[pillarIndex % CONTENT_PILLARS.length]
  const nextIndex = (pillarIndex + 1) % CONTENT_PILLARS.length

  const postingContext = launchTheme
    ? { prompt: launchTheme.prompt, theme: launchTheme.theme, pillar: null }
    : { prompt: pillar.prompt, theme: null, pillar: pillar.name }

  // Generate content with Claude
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  let generatedContent
  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: postingContext.prompt }],
    })
    generatedContent = (message.content[0]?.text || '').trim()
  } catch (err) {
    console.error('Claude error:', err)
    return res.status(500).json({ error: 'Content generation failed.' })
  }

  if (!generatedContent) {
    return res.status(500).json({ error: 'Claude returned empty content.' })
  }

  // Post to Twitter
  const twitterClient = new TwitterApi({
    appKey: process.env.TWITTER_API_KEY,
    appSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
  })

  let tweetId, tweetUrl
  const { isThread, tweets } = parseContent(generatedContent)

  try {
    if (isThread && tweets.length > 1) {
      let prevId = null
      for (const text of tweets) {
        const payload = { text }
        if (prevId) payload.reply = { in_reply_to_tweet_id: prevId }
        const result = await twitterClient.v2.tweet(payload)
        if (!prevId) {
          tweetId = result.data.id
          tweetUrl = `https://x.com/i/web/status/${tweetId}`
        }
        prevId = result.data.id
      }
    } else {
      const result = await twitterClient.v2.tweet({ text: tweets[0] })
      tweetId = result.data.id
      tweetUrl = `https://x.com/i/web/status/${tweetId}`
    }
  } catch (err) {
    console.error('Twitter post error:', err)
    const errMsg = err?.data?.detail || err?.message || 'Twitter posting failed.'

    // Log failed attempt
    const failRecord = {
      id: uuidv4(),
      content: generatedContent,
      status: 'failed',
      error: errMsg,
      theme: postingContext.theme,
      pillar: postingContext.pillar,
      attemptedAt: new Date().toISOString(),
      source: 'cron',
    }
    await redis.lpush('posts:history', JSON.stringify(failRecord))
    await redis.ltrim('posts:history', 0, 99)

    return res.status(500).json({ error: errMsg })
  }

  // Save to Redis history + update state
  const record = {
    id: uuidv4(),
    content: generatedContent,
    isThread,
    tweetCount: tweets.length,
    tweetId,
    tweetUrl,
    status: 'posted',
    postedAt: new Date().toISOString(),
    theme: postingContext.theme,
    pillar: postingContext.pillar,
    source: 'cron',
  }

  await Promise.all([
    redis.lpush('posts:history', JSON.stringify(record)),
    redis.ltrim('posts:history', 0, 99),
    redis.set('posts:last_posted_at', new Date().toISOString()),
    // Only advance pillar if not a launch theme day
    !launchTheme ? redis.set('posts:pillar_index', String(nextIndex)) : Promise.resolve(),
  ])

  return res.status(200).json({
    posted: true,
    tweetId,
    tweetUrl,
    isThread,
    tweetCount: tweets.length,
    theme: postingContext.theme,
    pillar: postingContext.pillar,
    content: generatedContent,
  })
}
