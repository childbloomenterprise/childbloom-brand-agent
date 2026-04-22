import axios from 'axios'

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
  return str.replace(/<[^>]*>/g, '').trim().slice(0, 500)
}

// Brand colors
const BRAND = {
  bg: '#0a0f1e',
  teal: '#0D9488',
  amber: '#F59E0B',
  white: '#f1f5f9',
}

// Build a Canva autofill payload for a branded card
function buildCanvaPayload(text, platform, style) {
  const dimensions =
    platform === 'twitter'
      ? { width: 1200, height: 675 }
      : { width: 1080, height: 1350 }

  const styleMap = {
    quote: 'quote_card',
    stat: 'stat_card',
    announcement: 'announcement_card',
  }

  return {
    brand: {
      colors: [BRAND.teal, BRAND.amber],
      name: 'ChildBloom',
    },
    design: {
      template_type: styleMap[style] || 'quote_card',
      dimensions,
      elements: [
        {
          type: 'text',
          content: text,
          style: {
            color: BRAND.white,
            fontSize: platform === 'twitter' ? 48 : 56,
            fontFamily: 'DM Serif Display',
            fontWeight: 'bold',
          },
        },
        {
          type: 'text',
          content: '— ChildBloom',
          style: {
            color: BRAND.teal,
            fontSize: 24,
            fontFamily: 'DM Sans',
          },
        },
      ],
      background: {
        color: BRAND.bg,
      },
    },
  }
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

  const { text, platform, style } = req.body || {}

  if (!text || !platform) {
    return res.status(400).json({ error: 'text and platform are required.' })
  }

  const cleanText = sanitize(text)
  if (!cleanText) {
    return res.status(400).json({ error: 'Invalid input.' })
  }

  // If no Canva API key configured, return placeholder response gracefully
  if (!process.env.CANVA_API_KEY) {
    return res.status(503).json({
      placeholder: true,
      message:
        'Canva API key not configured. Add CANVA_API_KEY to your environment variables to enable visual generation.',
    })
  }

  try {
    // Canva Connect API — create a design from autofill
    const payload = buildCanvaPayload(cleanText, platform, style || 'quote')

    const response = await axios.post(
      'https://api.canva.com/rest/v1/autofills',
      payload,
      {
        headers: {
          Authorization: `Bearer ${process.env.CANVA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 25000,
      }
    )

    const designId = response.data?.design?.id
    if (!designId) {
      throw new Error('No design ID returned from Canva')
    }

    // Export the design as PNG
    const exportResp = await axios.post(
      `https://api.canva.com/rest/v1/designs/${designId}/exports`,
      { format: 'png' },
      {
        headers: {
          Authorization: `Bearer ${process.env.CANVA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 25000,
      }
    )

    const imageUrl = exportResp.data?.urls?.[0] || exportResp.data?.url
    if (!imageUrl) {
      throw new Error('No image URL returned from Canva export')
    }

    return res.status(200).json({ imageUrl, designId })
  } catch (err) {
    console.error('Canva API error:', err?.response?.data || err.message)

    // Specific Canva auth error
    if (err?.response?.status === 401) {
      return res.status(401).json({ error: 'Invalid Canva API key. Check your CANVA_API_KEY.' })
    }

    return res.status(500).json({ error: 'Visual generation failed. Please try again.' })
  }
}
