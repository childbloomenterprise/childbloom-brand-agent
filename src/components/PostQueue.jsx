import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const STATUS_STYLE = {
  posted: { color: 'var(--teal-light)', label: '✓ Posted', bg: 'rgba(13,148,136,0.1)', border: 'rgba(13,148,136,0.25)' },
  failed: { color: '#f87171', label: '✗ Failed', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)' },
  queued: { color: 'var(--amber-light)', label: '· Queued', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' },
}

function TimeAgo({ iso }) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (diff < 1) return <span>just now</span>
  if (diff < 60) return <span>{diff}m ago</span>
  if (diff < 1440) return <span>{Math.floor(diff / 60)}h ago</span>
  return <span>{Math.floor(diff / 1440)}d ago</span>
}

function PostCard({ post }) {
  const [copied, setCopied] = useState(false)
  const st = STATUS_STYLE[post.status] || STATUS_STYLE.queued

  function handleCopy() {
    navigator.clipboard.writeText(post.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="card fade-in"
      style={{ borderColor: st.border, background: 'var(--bg-card)' }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em',
              padding: '0.2rem 0.6rem', borderRadius: '9999px',
              color: st.color, background: st.bg, border: `1px solid ${st.border}`,
            }}
          >
            {st.label}
          </span>
          {post.source === 'cron' && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.5rem', borderRadius: '9999px', border: '1px solid var(--border)' }}>
              🤖 Auto
            </span>
          )}
          {post.isThread && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.5rem', borderRadius: '9999px', border: '1px solid var(--border)' }}>
              🧵 Thread ({post.tweetCount})
            </span>
          )}
          {(post.theme || post.pillar) && (
            <span style={{ fontSize: '0.72rem', color: 'var(--amber-light)' }}>
              {post.theme || post.pillar}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {post.postedAt ? <TimeAgo iso={post.postedAt} /> : post.attemptedAt ? <TimeAgo iso={post.attemptedAt} /> : ''}
          </span>
          <button className="btn-ghost" onClick={handleCopy} style={{ color: copied ? 'var(--teal-light)' : undefined }}>
            {copied ? '✓' : '⎘'}
          </button>
          {post.tweetUrl && (
            <a
              href={post.tweetUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
              style={{ textDecoration: 'none', fontSize: '0.8rem' }}
            >
              View 𝕏
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.7,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {post.content}
      </div>

      {/* Error message */}
      {post.error && (
        <div style={{ marginTop: '0.625rem', fontSize: '0.78rem', color: '#f87171', background: 'rgba(239,68,68,0.06)', padding: '0.5rem 0.75rem', borderRadius: '0.5rem' }}>
          Error: {post.error}
        </div>
      )}
    </div>
  )
}

function ManualPost() {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function handlePost() {
    if (!content.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const { data } = await axios.post('/api/post-to-twitter', { content })
      setResult(data)
      setContent('')
    } catch (err) {
      setError(err?.response?.data?.error || 'Posting failed. Check your Twitter API keys.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(13,148,136,0.2)' }}>
      <div style={{ fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>𝕏</span> Post to X manually
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        placeholder="Paste or type your tweet / thread (numbered 1/ 2/ 3/ for threads)..."
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.875rem', flexWrap: 'wrap' }}>
        <button
          className="btn-primary"
          onClick={handlePost}
          disabled={!content.trim() || loading}
          style={{ gap: '0.5rem' }}
        >
          {loading ? (
            <>
              <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
              Posting...
            </>
          ) : (
            '🚀 Post now'
          )}
        </button>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {content.length > 0 && (content.startsWith('1/') || /\n\d+\//.test(content))
            ? '🧵 Thread detected'
            : content.length > 280
            ? <span style={{ color: '#f87171' }}>⚠ Over 280 chars — format as thread (1/ 2/ ...)</span>
            : `${content.length}/280`}
        </span>
      </div>
      {error && (
        <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#f87171', background: 'rgba(239,68,68,0.06)', padding: '0.75rem', borderRadius: '0.5rem' }}>
          ⚠️ {error}
        </div>
      )}
      {result && (
        <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--teal-light)', background: 'rgba(13,148,136,0.06)', padding: '0.75rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          ✓ Posted{result.isThread ? ` as ${result.tweetCount}-tweet thread` : ''}!{' '}
          <a href={result.tweetUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--teal-light)', fontWeight: 600 }}>
            View on X →
          </a>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

export default function PostQueue() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastPostedAt, setLastPostedAt] = useState(null)
  const [redisConfigured, setRedisConfigured] = useState(true)
  const [error, setError] = useState('')

  const fetchHistory = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/get-history')
      setPosts(data.posts || [])
      setLastPostedAt(data.lastPostedAt)
      setRedisConfigured(data.redisConfigured !== false)
    } catch (err) {
      setError('Could not load post history.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory()
    const interval = setInterval(fetchHistory, 30000) // refresh every 30s
    return () => clearInterval(interval)
  }, [fetchHistory])

  const postedCount = posts.filter((p) => p.status === 'posted').length
  const failedCount = posts.filter((p) => p.status === 'failed').length

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.375rem' }}>
        <h2 className="section-heading" style={{ margin: 0 }}>X / Twitter Feed</h2>
        <button className="btn-ghost" onClick={fetchHistory} style={{ fontSize: '0.8rem' }}>
          ↻ Refresh
        </button>
      </div>
      <p className="section-sub">Auto-posts every 2 hours (7 AM–9 PM IST) · Manual posting available below</p>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Total posted', value: postedCount, color: 'var(--teal-light)' },
          { label: 'Failed', value: failedCount, color: failedCount > 0 ? '#f87171' : 'var(--text-muted)' },
          { label: 'Last post', value: lastPostedAt ? <span style={{ fontSize: '0.78rem' }}><TimeAgo iso={lastPostedAt} /></span> : '—', color: 'var(--text-secondary)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ flex: 1, minWidth: 100, padding: '0.875rem 1rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
            <div style={{ fontWeight: 700, fontSize: '1.25rem', color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Manual post */}
      <ManualPost />

      {/* Setup notice if Redis not configured */}
      {!redisConfigured && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.05)' }}>
          <div style={{ fontWeight: 600, color: 'var(--amber-light)', marginBottom: '0.375rem' }}>⚙️ Redis not configured</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Add <code style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>UPSTASH_REDIS_REST_URL</code> and{' '}
            <code style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>UPSTASH_REDIS_REST_TOKEN</code>{' '}
            to Vercel environment variables to enable post history and auto-posting.
          </div>
        </div>
      )}

      {/* Post history */}
      <div style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Post History
      </div>

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="card shimmer" style={{ height: 120 }} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="card" style={{ color: '#f87171', fontSize: '0.875rem' }}>⚠️ {error}</div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>𝕏</div>
          <div>No posts yet. The auto-poster fires every 2 hours during 7 AM–9 PM IST.</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>You can also post manually above.</div>
        </div>
      )}

      {!loading && posts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
