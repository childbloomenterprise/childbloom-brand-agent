import { Redis } from '@upstash/redis'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return res.status(200).json({ posts: [], redisConfigured: false })
  }

  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  })

  try {
    const raw = await redis.lrange('posts:history', 0, 29) // last 30
    const posts = raw.map((item) => {
      try {
        return typeof item === 'string' ? JSON.parse(item) : item
      } catch {
        return null
      }
    }).filter(Boolean)

    const lastPostedAt = await redis.get('posts:last_posted_at')

    return res.status(200).json({ posts, lastPostedAt, redisConfigured: true })
  } catch (err) {
    console.error('Redis error:', err)
    return res.status(500).json({ error: 'Failed to fetch history.' })
  }
}
