import { useState } from 'react'
import { generateReply } from '../lib/claudeApi'

const COMMENT_TYPES = [
  { label: '❓ Question', text: 'How exactly does ChildBloom personalise learning for each child?' },
  { label: '👏 Praise', text: 'This is exactly what Indian edtech has been missing. Excited to see where this goes!' },
  { label: '🤔 Criticism', text: "I'm sceptical that AI can truly understand a child's development. Isn't this just another engagement hack?" },
  { label: '🤝 Collaboration', text: "We're building something complementary in the school-assessment space. Would love to connect and explore synergies." },
]

function ShimmerReply() {
  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <div className="shimmer" style={{ height: 20, width: '35%', borderRadius: 6, marginBottom: 12 }} />
      <div className="shimmer" style={{ height: 14, width: '100%', borderRadius: 4, marginBottom: 8 }} />
      <div className="shimmer" style={{ height: 14, width: '75%', borderRadius: 4 }} />
    </div>
  )
}

export default function ReplyGenerator() {
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [reply, setReply] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleGenerate() {
    if (!comment.trim()) return
    setLoading(true)
    setError('')
    setReply('')
    try {
      const data = await generateReply(comment)
      setReply(data.reply || '')
    } catch (err) {
      setError(
        err?.response?.data?.error || 'Something went wrong. Check your API key and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(reply)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <h2 className="section-heading">Reply Generator</h2>
      <p className="section-sub">
        Paste a comment from LinkedIn or X. Get a warm, direct reply that adds real value.
      </p>

      {/* Quick-fill chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {COMMENT_TYPES.map((c) => (
          <button
            key={c.label}
            className="chip"
            onClick={() => setComment(c.text)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Comment input */}
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
        placeholder="Paste the comment you want to reply to..."
      />

      <button
        className="btn-primary"
        onClick={handleGenerate}
        disabled={!comment.trim() || loading}
        style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
      >
        {loading ? (
          <>
            <span
              style={{
                width: 16,
                height: 16,
                border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.7s linear infinite',
              }}
            />
            Crafting reply...
          </>
        ) : (
          '💬 Generate Reply'
        )}
      </button>

      {/* Error */}
      {error && (
        <div
          className="card fade-in"
          style={{
            marginTop: '1rem',
            borderColor: 'rgba(239,68,68,0.3)',
            background: 'rgba(239,68,68,0.05)',
            color: 'rgb(252,165,165)',
            fontSize: '0.875rem',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {loading && <ShimmerReply />}

      {/* Reply output */}
      {!loading && reply && (
        <div className="card fade-in" style={{ marginTop: '1rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.875rem',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              💬 Your Reply
            </span>
            <button
              className="btn-ghost"
              onClick={handleCopy}
              style={{ color: copied ? 'var(--teal-light)' : undefined }}
            >
              {copied ? '✓ Copied' : '⎘ Copy'}
            </button>
          </div>
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
          />

          {/* Tips */}
          <div
            style={{
              marginTop: '0.875rem',
              padding: '0.75rem',
              borderRadius: '0.5rem',
              background: 'rgba(13,148,136,0.06)',
              border: '1px solid rgba(13,148,136,0.15)',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
            }}
          >
            💡 Tip: Reply within the first hour after posting — early engagement signals boost reach by 3–4×
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
