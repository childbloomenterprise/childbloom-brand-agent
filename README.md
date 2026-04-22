# ChildBloom Brand Agent

An AI-powered personal brand engine for the ChildBloom founder — generate LinkedIn and X posts, craft replies, create visual cards, and manage your 6-day launch calendar, all in one dark-mode web app.

---

## Setup

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/childbloom-brand-agent.git
cd childbloom-brand-agent

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Open .env.local and fill in your API keys (see below)

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Getting API Keys

### Anthropic (required)
1. Go to [platform.anthropic.com](https://platform.anthropic.com)
2. Create an account / sign in
3. Navigate to **API Keys** → **Create Key**
4. Copy the key into `.env.local` as `ANTHROPIC_API_KEY`

### Canva (optional — for visual card generation)
1. Go to [developer.canva.com](https://developer.canva.com)
2. Create a developer account
3. Create an app and generate an API key
4. Copy the key into `.env.local` as `CANVA_API_KEY`

> The app works fully without the Canva key — visual generation will show a graceful "not connected" message.

---

## Deploy to Vercel

### Option A — Vercel CLI (recommended)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login
vercel login

# Deploy (from project root)
vercel

# Follow the prompts:
# - Link to existing project? No → create new
# - Project name: childbloom-brand-agent
# - Build command: npm run build
# - Output directory: dist
# - Override settings? No
```

### Option B — Vercel Dashboard

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repo
4. Vercel auto-detects Vite — click **Deploy**
5. After first deploy, go to **Settings → Environment Variables** and add your keys

### Environment Variables to add in Vercel Dashboard

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | Powers AI content generation |
| `CANVA_API_KEY` | Optional | Powers visual card generation |
| `VITE_APP_NAME` | Optional | Defaults to "ChildBloom Brand Agent" |

---

## Monthly Cost Estimate (INR)

| Service | Usage | Monthly Cost |
|---|---|---|
| Anthropic API (Claude Haiku) | ~500 generations/month | ₹200–₹500 |
| Vercel (Hobby plan) | Free tier | ₹0 |
| Vercel (Pro plan, if needed) | Unlimited bandwidth | ₹1,700/mo |
| Canva Connect API | Free tier available | ₹0–₹800 |
| **Total** | | **~₹200–₹1,300/mo** |

> Claude Haiku is priced at $0.25 per million input tokens + $1.25 per million output tokens. At ~500 posts/month, expect ₹200–500/month.

---

## Project Structure

```
childbloom-brand-agent/
├── src/
│   ├── App.jsx                    # Tab navigation + layout
│   ├── main.jsx                   # React entry point
│   ├── index.css                  # Design system CSS variables
│   ├── components/
│   │   ├── ContentGenerator.jsx   # LinkedIn + X content generation
│   │   ├── ReplyGenerator.jsx     # Comment reply generation
│   │   ├── VisualCardGenerator.jsx # Canva visual card creation
│   │   ├── SchedulePlanner.jsx    # 6-day launch calendar
│   │   └── GrowthTips.jsx         # Tactical growth playbook
│   ├── lib/
│   │   ├── claudeApi.js           # Frontend → /api wrappers
│   │   └── canvaApi.js
│   └── constants/
│       └── brandVoice.js          # Brand voice, pillars, tips, schedule
├── api/
│   ├── generate-content.js        # Vercel serverless: content generation
│   ├── generate-reply.js          # Vercel serverless: reply generation
│   └── generate-visual.js         # Vercel serverless: Canva visual
├── .env.example                   # Template for environment variables
├── vercel.json                    # Vercel function config + rewrites
└── vite.config.js                 # Vite + dev proxy config
```

---

Built for founders who ship with intention. 🌱
