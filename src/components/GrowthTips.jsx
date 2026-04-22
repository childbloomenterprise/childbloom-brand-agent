import { useState } from 'react'
import { GROWTH_TIPS } from '../constants/brandVoice'

const CATEGORIES = ['All', 'Timing', 'Hooks', 'Content Types', 'Engagement', 'Repurposing']

const CATEGORY_COLORS = {
  Timing: { bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.25)', text: '#a5b4fc' },
  Hooks: { bg: 'rgba(13,148,136,0.1)', border: 'rgba(13,148,136,0.25)', text: 'var(--teal-light)' },
  'Content Types': { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', text: 'var(--amber-light)' },
  Engagement: { bg: 'rgba(236,72,153,0.1)', border: 'rgba(236,72,153,0.25)', text: '#f9a8d4' },
  Repurposing: { bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.25)', text: '#86efac' },
}

export default function GrowthTips() {
  const [activeCategory, setActiveCategory] = useState('All')

  const filtered =
    activeCategory === 'All'
      ? GROWTH_TIPS
      : GROWTH_TIPS.filter((t) => t.category === activeCategory)

  return (
    <div>
      <h2 className="section-heading">Growth Tactics</h2>
      <p className="section-sub">
        Founder-specific playbook for LinkedIn and X — tuned for Indian startup ecosystem and edtech builders.
      </p>

      {/* Category filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`chip${activeCategory === cat ? ' active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tips grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
        }}
      >
        {filtered.map((tip, i) => {
          const colors = CATEGORY_COLORS[tip.category] || CATEGORY_COLORS.Hooks

          return (
            <div
              key={i}
              className="card fade-in"
              style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}
            >
              {/* Icon + category */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <span
                  style={{
                    fontSize: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  {tip.icon}
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: colors.text,
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                    padding: '0.2rem 0.5rem',
                    borderRadius: '9999px',
                  }}
                >
                  {tip.category}
                </span>
              </div>

              {/* Title */}
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: 'var(--text-primary)',
                  lineHeight: 1.4,
                }}
              >
                {tip.title}
              </div>

              {/* Tip content */}
              <div
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.7,
                }}
              >
                {tip.tip}
              </div>
            </div>
          )
        })}
      </div>

      {/* Bottom CTA */}
      <div
        className="card"
        style={{
          marginTop: '1.5rem',
          background: 'linear-gradient(135deg, rgba(13,148,136,0.08), rgba(245,158,11,0.06))',
          border: '1px solid rgba(13,148,136,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <div
            style={{
              fontFamily: '"DM Serif Display", Georgia, serif',
              fontSize: '1.05rem',
              color: 'var(--text-primary)',
              marginBottom: '0.375rem',
            }}
          >
            Your first post is in 6 days
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            April 22 — The Announcement. Go write it now.
          </div>
        </div>
        <div
          style={{
            padding: '0.625rem 1.25rem',
            borderRadius: '0.75rem',
            background: 'linear-gradient(135deg, var(--teal), #0a7a70)',
            color: 'white',
            fontWeight: 600,
            fontSize: '0.85rem',
            whiteSpace: 'nowrap',
          }}
        >
          🚀 Launch: Apr 28
        </div>
      </div>
    </div>
  )
}
