import { TwitterApi } from 'twitter-api-v2'
import { Redis } from '@upstash/redis'
import { v4 as uuidv4 } from 'uuid'

const ipRequestMap = new Map()
const RATE_LIMIT = 10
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
  return str.replace(/<[^>]*>/g, '').trim()
}

// Detect if content is a thread (numbered 1/ 2/ 3/)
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
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const ip = req.headers['x-forwarded-for']?.split(',')[0] || 'unknown'
  if (isRateLimited(ip)) return res.status(429).json({ error: 'Too many requests.' })

  const required = ['TWITTER_API_KEY', 'TWITTER_API_SECRET', 'TWITTER_ACCESS_TOKEN', 'TWITTER_ACCESS_TOKEN_SECRET']
  const missing = required.filter((k) => !process.env[k])
  if (missing.length) {
    return res.status(500).json({ error: `Missing env vars: ${missing.join(', ')}` })
  }

  const { content } = req.body || {}
  if (!content) return res.status(400).json({ error: 'content is required.' })

  const clean = sanitize(content)
  if (!clean) return res.status(400).json({ error: 'Invalid input.' })

  const client = new TwitterApi({
    appKey: process.env.TWITTER_API_KEY,
    appSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
  })

  try {
    const { isThread, tweets } = parseContent(clean)
    let tweetId, tweetUrl

    if (isThread && tweets.length > 1) {
      // Post thread — each tweet replies to the previous
      let prevId = null
      for (const text of tweets) {
        const payload = { text }
        if (prevId) payload.reply = { in_reply_to_tweet_id: prevId }
        const result = await client.v2.tweet(payload)
        if (!prevId) {
          tweetId = result.data.id
          tweetUrl = `https://x.com/i/web/status/${tweetId}`
        }
        prevId = result.data.id
      }
    } else {
      const result = await client.v2.tweet({ text: tweets[0] })
      tweetId = result.data.id
      tweetUrl = `https://x.com/i/web/status/${tweetId}`
    }

    // Save to Redis history if configured
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
      const record = {
        id: uuidv4(),
        content: clean,
        isThread,
        tweetCount: tweets.length,
        tweetId,
        tweetUrl,
        status: 'posted',
        postedAt: new Date().toISOString(),
        source: 'manual',
      }
      await redis.lpush('posts:history', JSON.stringify(record))
      await redis.ltrim('posts:history', 0, 99) // keep last 100
    }

    return res.status(200).json({ tweetId, tweetUrl, isThread, tweetCount: tweets.length })
  } catch (err) {
    console.error('Twitter error:', err)
    const msg = err?.data?.detail || err?.data?.errors?.[0]?.message || err.message || 'Posting failed.'
    return res.status(500).json({ error: msg })
  }
}
