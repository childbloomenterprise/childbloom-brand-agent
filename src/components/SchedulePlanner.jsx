import { useState } from 'react'
import { LAUNCH_PLAN } from '../constants/brandVoice'

const STATUS_CYCLE = ['draft', 'ready', 'posted']
const STATUS_LABELS = {
  draft: { label: '· Draft', color: 'var(--text-muted)' },
  ready: { label: '✓ Ready', color: 'var(--teal-light)' },
  posted: { label: '✦ Posted', color: 'var(--amber-light)' },
}

export default function SchedulePlanner({ onSelectDay }) {
  const [plan, setPlan] = useState(LAUNCH_PLAN)
  const [selected, setSelected] = useState(null)

  function cycleStatus(day) {
    setPlan((prev) =>
      prev.map((d) => {
        if (d.day !== day) return d
        const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(d.status) + 1) % STATUS_CYCLE.length]
        return { ...d, status: next }
      })
    )
  }

  return (
    <div>
      <h2 className="section-heading">Launch Schedule</h2>
      <p className="section-sub">
        Your 6-day ChildBloom launch content plan — Apr 22–28. Click a day to write that post.
      </p>

      {/* Calendar grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1rem',
        }}
      >
        {plan.map((day) => {
          const isSelected = selected === day.day
          const statusStyle = STATUS_LABELS[day.status]
          const isLaunchDay = day.day === 6

          return (
            <div
              key={day.day}
              className="card"
              style={{
                cursor: 'pointer',
                border: isSelected
                  ? '1px solid var(--teal)'
                  : isLaunchDay
                  ? '1px solid rgba(245,158,11,0.3)'
                  : undefined,
                background: isLaunchDay
                  ? 'rgba(245,158,11,0.04)'
                  : isSelected
                  ? 'rgba(13,148,136,0.06)'
                  : undefined,
                transition: 'all 0.2s ease',
              }}
              onClick={() => setSelected(day.day)}
            >
              {/* Day number + date */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.625rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: isLaunchDay
                        ? 'linear-gradient(135deg, var(--amber), #d97706)'
                        : 'rgba(13,148,136,0.15)',
                      color: isLaunchDay ? 'white' : 'var(--teal-light)',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                    }}
                  >
                    {day.day}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {day.date}
                  </span>
                </div>

                {/* Status badge */}
                <button
                  className="btn-ghost"
                  style={{
                    color: statusStyle.color,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '0.2rem 0.5rem',
                  }}
                  onClick={(e) => {
                    e.stopPropagation()
                    cycleStatus(day.day)
                  }}
                  title="Click to change status"
                >
                  {statusStyle.label}
                </button>
              </div>

              {/* Theme */}
              <div
                style={{
                  fontFamily: '"DM Serif Display", Georgia, serif',
                  fontSize: '1.05rem',
                  color: isLaunchDay ? 'var(--amber-light)' : 'var(--text-primary)',
                  marginBottom: '0.375rem',
                }}
              >
                {isLaunchDay && '🚀 '}{day.theme}
              </div>

              {/* Description */}
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {day.description}
              </div>

              {/* CTA if selected */}
              {isSelected && (
                <button
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '0.875rem', fontSize: '0.82rem' }}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectDay(`Day ${day.day} — ${day.theme}: ${day.description}`)
                  }}
                >
                  ✍️ Write this post
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div
        className="card"
        style={{
          marginTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1.25rem',
          alignItems: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
        }}
      >
        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Status:</span>
        {Object.entries(STATUS_LABELS).map(([key, val]) => (
          <span key={key} style={{ color: val.color }}>
            {val.label}
          </span>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>
          Click any day to select · Click status to cycle
        </span>
      </div>
    </div>
  )
}
