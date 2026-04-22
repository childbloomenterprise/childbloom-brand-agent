export const BRAND_PROFILE = {
  product: 'ChildBloom',
  tagline: 'AI-powered child development platform, India',
  niche: 'AI × EdTech × Child Development',
  audience: 'Indian parents, edtech investors, fellow founders, product builders',
  signaturePOV:
    "India's children deserve AI built with intention — not just engagement hacks",
  tone: 'Transparent, thoughtful, bold, raw, builder-mode — NOT corporate, NOT startup-flashy',
  location: 'Kerala, India',
}

export const CONTENT_PILLARS = [
  {
    name: 'Builder Pillar',
    description: 'Raw honest lessons from building AI products for kids',
  },
  {
    name: 'Vision Pillar',
    description: 'The future of childhood in the age of AI',
  },
  {
    name: 'Technical Pillar',
    description: 'Real engineering decisions and real tradeoffs',
  },
]

export const LINKEDIN_RULES = `
LINKEDIN POST RULES:
- Length: 150–250 words
- Start with a hook: a counterintuitive truth, a specific failure, or a confession
- Mix short punchy sentences with depth
- End with a question or soft CTA
- Max 3 relevant hashtags
- Sound like a real human founder, not a marketer or ghostwriter
- Be specific: real numbers, real decisions, real moments
- No buzzwords: no "synergy", "leverage", "game-changer", "disrupt"
`

export const TWITTER_RULES = `
TWITTER/X POST RULES:
- Single strong tweet under 280 chars OR a thread of 2–4 tweets numbered 1/ 2/ 3/
- Punchy and direct, every word earns its place
- No hashtag spam (max 1 if truly needed)
- Real and specific, not generic platitudes
- Hook must be in the first line
`

export const REPLY_RULES = `
REPLY RULES:
- 1–3 sentences max
- Acknowledge the commenter's specific point first
- Add genuine value — a stat, insight, follow-up question, or personal angle
- No hashtags
- Warm but direct
- Never sycophantic ("Great point!", "Absolutely!")
`

export const SYSTEM_PROMPT = `You are the personal brand voice AI for a tech founder building ChildBloom — an AI-powered child development platform for India.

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

${LINKEDIN_RULES}

${TWITTER_RULES}

Always write from the first-person perspective of the founder. Be human, be specific, be honest.`

export const EXAMPLE_INPUTS = [
  {
    label: 'Builder moment',
    text: "We almost shipped a feature that would have gamified children's focus time like a casino slot machine. We caught it in review. Here's what happened.",
  },
  {
    label: 'Vision take',
    text: "Most edtech in India is just YouTube with a paywall. I think the next decade belongs to AI that understands a child's learning rhythm, not just their test scores.",
  },
  {
    label: 'Technical decision',
    text: "We chose not to use a recommendation algorithm for ChildBloom even though every investor asked us why. The reason is about child safety and attention economics.",
  },
]

export const LAUNCH_PLAN = [
  {
    day: 1,
    date: 'Apr 22',
    theme: 'The Announcement',
    description: 'Launch ChildBloom publicly for the first time',
    status: 'ready',
  },
  {
    day: 2,
    date: 'Apr 23',
    theme: 'The Problem',
    description: "Why existing edtech fails India's children",
    status: 'draft',
  },
  {
    day: 3,
    date: 'Apr 24',
    theme: 'The Builder',
    description: 'A raw behind-the-scenes of building ChildBloom',
    status: 'draft',
  },
  {
    day: 4,
    date: 'Apr 25',
    theme: 'Social Proof',
    description: 'First user stories and early results',
    status: 'draft',
  },
  {
    day: 5,
    date: 'Apr 27',
    theme: 'The Countdown',
    description: '24 hours to launch — what we learned',
    status: 'draft',
  },
  {
    day: 6,
    date: 'Apr 28',
    theme: 'LAUNCH DAY',
    description: 'ChildBloom is live. The story so far.',
    status: 'draft',
  },
]

export const GROWTH_TIPS = [
  {
    category: 'Timing',
    icon: '⏰',
    title: 'Post when India wakes up',
    tip: 'LinkedIn engagement in India peaks 8–10 AM IST on weekdays. Schedule your posts for 8:30 AM. Avoid posting after 7 PM — feed algorithms deprioritize overnight content.',
  },
  {
    category: 'Timing',
    icon: '📅',
    title: 'Twitter sweet spot',
    tip: 'X/Twitter in India peaks 9–11 AM and 9–11 PM IST. The evening window is underutilized by founders — less competition, higher engagement per post.',
  },
  {
    category: 'Hooks',
    icon: '🎯',
    title: 'Start with the failure',
    tip: "The highest-performing founder posts start with a specific failure or counterintuitive decision. \"We almost did X\" outperforms \"We learned X\" every time. Specificity is the hook.",
  },
  {
    category: 'Hooks',
    icon: '🔢',
    title: 'Use real numbers',
    tip: '"3 weeks" beats "a few weeks". "₹12 lakhs" beats "significant investment". Real numbers signal authenticity and stop the scroll better than any power word.',
  },
  {
    category: 'Content Types',
    icon: '🏗️',
    title: 'Build-in-public posts',
    tip: 'Share real metrics, real decisions, real mistakes. Indian edtech founders who show vulnerability get 3–5x more engagement than polished announcement posts. The audience wants the real story.',
  },
  {
    category: 'Content Types',
    icon: '🧵',
    title: 'Twitter threads > single tweets',
    tip: 'For nuanced takes (AI safety, child development philosophy), use a 3–4 tweet thread. The first tweet is the hook, the last tweet is the CTA. Threads get shared 2x more than single tweets.',
  },
  {
    category: 'Engagement',
    icon: '💬',
    title: 'Reply within the first hour',
    tip: 'LinkedIn and X algorithms heavily favour posts with early engagement. Spend 20 minutes after posting actively replying to every comment. This can 3–4x your reach on any given post.',
  },
  {
    category: 'Engagement',
    icon: '🤝',
    title: 'Comment on investor posts',
    tip: 'Identify 10 active edtech/AI investors on LinkedIn. Comment substantively on their posts 3–4 times per week. Insightful comments get you on their radar faster than cold outreach.',
  },
  {
    category: 'Repurposing',
    icon: '♻️',
    title: 'LinkedIn → Twitter pipeline',
    tip: 'Every LinkedIn post can become a 3-tweet thread. Strip the hashtags, tighten each paragraph to one punchy sentence, and post on X the same day. Different audience, double the impact.',
  },
  {
    category: 'Repurposing',
    icon: '📸',
    title: 'Quote cards for mobile',
    tip: "India's social media consumption is 80%+ mobile. A visual quote card of your best line gets 2–3x more shares than plain text on mobile feeds. Create one card per post using ChildBloom's brand colors.",
  },
]
