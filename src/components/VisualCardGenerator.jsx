import { useState, useEffect } from 'react'
import { generateVisual } from '../lib/canvaApi'

const PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn', icon: '💼', size: '1080 × 1350' },
  { value: 'twitter', label: 'X / Twitter', icon: '𝕏', size: '1200 × 675' },
]

const STYLES = [
  { value: 'quote', label: '💬 Quote Card', desc: 'Bold quote on branded background' },
  { value: 'stat', label: '📊 Stat Card', desc: 'Key number or metric highlighted' },
  { value: 'announcement', label: '📣 Announcement', desc: 'Launch or milestone announcement' },
]

export default function VisualCardGenerator({ initialText }) {
  const [text, setText] = useState('')
  const [platform, setPlatform] = useState('linkedin')
  const [style, setStyle] = useState('quote')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [canvaNotConnected, setCanvaNotConnected] = useState(false)

  useEffect(() => {
    if (initialText) setText(initialText)
  }, [initialText])

  async function handleGenerate() {
    if (!text.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    setCanvaNotConnected(false)
    try {
      const data = await generateVisual(text, platform, style)
      if (data.placeholder) {
        setCanvaNotConnected(true)
        setResult(data)
      } else {
        setResult(data)
      }
    } catch (err) {
      if (err?.response?.status === 503) {
        setCanvaNotConnected(true)
        setResult({ placeholder: true, message: err?.response?.data?.message })
      } else {
        setError(err?.response?.data?.error || 'Something went wrong generating your visual.')
      }
    } finally {
      setLoading(false)
    }
  }

  const selectedPlatform = PLATFORMS.find((p) => p.value === platform)
  const charCount = text.length

  return (
    <div>
      <h2 className="section-heading">Visual Card Generator</h2>
      <p className="section-sub">
        Turn your best lines into branded visual cards — auto-filled from generated content or type manually.
      </p>

      {/* Text input */}
      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        Quote or key line
      </label>
      <div style={{ position: 'relative' }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          placeholder="Paste your best line or key stat from the generated content..."
        />
        <div style={{ position: 'absolute', bottom: '0.75rem', right: '0.875rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {charCount}/500
        </div>
      </div>

      {/* Platform selector */}
      <div style={{ marginTop: '1.25rem' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
          Platform
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {PLATFORMS.map((p) => (
            <button
              key={p.value}
              className={`chip${platform === p.value ? ' active' : ''}`}
              onClick={() => setPlatform(p.value)}
            >
              <span>{p.icon}</span>
              <span>{p.label}</span>
              <span style={{ opacity: 0.6, fontSize: '0.72rem' }}>({p.size})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Style selector */}
      <div style={{ marginTop: '1.25rem' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
          Card style
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {STYLES.map((s) => (
            <button
              key={s.value}
              className={`chip${style === s.value ? ' active' : ''}`}
              onClick={() => setStyle(s.value)}
              title={s.desc}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        className="btn-primary"
        onClick={handleGenerate}
        disabled={!text.trim() || loading}
        style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem' }}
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
            Creating visual...
          </>
        ) : (
          '🎨 Generate Visual Card'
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

      {/* Canva not connected */}
      {canvaNotConnected && (
        <div
          className="card fade-in"
          style={{
            marginTop: '1.25rem',
            borderColor: 'rgba(245,158,11,0.3)',
            background: 'rgba(245,158,11,0.05)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🎨</span>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--amber-light)', marginBottom: '0.5rem' }}>
                Canva API not connected
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Connect your Canva API key in settings to enable visual generation. Get your key at{' '}
                <span style={{ color: 'var(--teal-light)' }}>developer.canva.com</span>.
              </div>
              <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Add <code style={{ fontFamily: 'JetBrains Mono, monospace', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>CANVA_API_KEY</code> to your Vercel environment variables to activate.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview area */}
      {!canvaNotConnected && result && result.imageUrl && (
        <div className="card fade-in" style={{ marginTop: '1.25rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
            }}
          >
            <span style={{ fontWeight: 600 }}>✅ Visual generated</span>
            <a
              href={result.imageUrl}
              download="childbloom-card.png"
              className="btn-secondary"
              style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '0.5rem 1rem' }}
              target="_blank"
              rel="noreferrer"
            >
              ⬇ Download
            </a>
          </div>
          <div
            style={{
              borderRadius: '0.75rem',
              overflow: 'hidden',
              border: '1px solid var(--border)',
              aspectRatio: platform === 'linkedin' ? '4/5' : '16/9',
              background: '#0a0f1e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={result.imageUrl}
              alt="Generated visual card"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}

      {/* Blank preview placeholder when nothing generated */}
      {!result && !loading && !canvaNotConnected && (
        <div
          className="card"
          style={{
            marginTop: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 200,
            borderStyle: 'dashed',
            color: 'var(--text-muted)',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '2rem' }}>🖼️</span>
          <div style={{ fontSize: '0.875rem' }}>
            Visual preview will appear here — {selectedPlatform.size}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
