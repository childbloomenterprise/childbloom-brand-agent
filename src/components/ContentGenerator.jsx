import { useState, useEffect, useRef } from 'react'
import { generateContent } from '../lib/claudeApi'
import { EXAMPLE_INPUTS } from '../constants/brandVoice'

const PLATFORM_OPTIONS = [
  { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
  { value: 'twitter', label: 'X / Twitter', icon: '𝕏' },
  { value: 'both', label: 'Both', icon: '⚡' },
]

function ShimmerCard() {
  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <div
        className="shimmer"
        style={{ height: 20, width: '40%', borderRadius: 6, marginBottom: 16 }}
      />
      <div className="shimmer" style={{ height: 14, width: '100%', borderRadius: 4, marginBottom: 8 }} />
      <div className="shimmer" style={{ height: 14, width: '90%', borderRadius: 4, marginBottom: 8 }} />
      <div className="shimmer" style={{ height: 14, width: '80%', borderRadius: 4, marginBottom: 8 }} />
      <div className="shimmer" style={{ height: 14, width: '70%', borderRadius: 4 }} />
    </div>
  )
}

function OutputCard({ platform, icon, content, onContentChange, onSendToVisuals }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const words = content.trim() ? content.trim().split(/\s+/).length : 0

  return (
    <div className="card fade-in" style={{ marginTop: '1rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.875rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          <span style={{ fontSize: '1.1rem' }}>{icon}</span>
          <span>{platform}</span>
          <span
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              fontWeight: 400,
              marginLeft: '0.25rem',
            }}
          >
            {words} words
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className="btn-ghost"
            onClick={() => onSendToVisuals(content)}
            title="Create visual card"
          >
            🎨 Visual
          </button>
          <button
            className="btn-ghost"
            onClick={handleCopy}
            style={{ color: copied ? 'var(--teal-light)' : undefined }}
          >
            {copied ? '✓ Copied' : '⎘ Copy'}
          </button>
        </div>
      </div>
      <textarea
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        rows={platform === 'LinkedIn' ? 8 : 5}
        style={{ minHeight: platform === 'LinkedIn' ? 160 : 100 }}
      />
    </div>
  )
}

export default function ContentGenerator({ prefilled, onClearPrefilled, onSendToVisuals }) {
  const [input, setInput] = useState('')
  const [platform, setPlatform] = useState('both')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [outputs, setOutputs] = useState({ linkedin: '', twitter: '' })
  const [hasGenerated, setHasGenerated] = useState(false)
  const textareaRef = useRef(null)

  useEffect(() => {
    if (prefilled) {
      setInput(prefilled)
      onClearPrefilled()
      textareaRef.current?.focus()
    }
  }, [prefilled, onClearPrefilled])

  async function handleGenerate() {
    if (!input.trim()) return
    setLoading(true)
    setError('')
    setHasGenerated(false)
    try {
      const data = await generateContent(input, platform)
      setOutputs({ linkedin: data.linkedin || '', twitter: data.twitter || '' })
      setHasGenerated(true)
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          'Something went wrong. Check your API key and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleGenerate()
    }
  }

  const charCount = input.length
  const isOverLimit = charCount > 2000

  return (
    <div>
      <h2 className="section-heading">Content Generator</h2>
      <p className="section-sub">
        Drop a raw idea — voice note transcript, bullet, half-thought. The agent handles the rest.
      </p>

      {/* Example chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {EXAMPLE_INPUTS.map((ex) => (
          <button
            key={ex.label}
            className="chip"
            onClick={() => setInput(ex.text)}
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={5}
          placeholder="Drop your raw thought — voice note transcript, bullet, half-sentence. Doesn't matter."
          style={{
            borderColor: isOverLimit ? 'rgba(239,68,68,0.5)' : undefined,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0.75rem',
            right: '0.875rem',
            fontSize: '0.75rem',
            color: isOverLimit ? 'rgb(239,68,68)' : 'var(--text-muted)',
          }}
        >
          {charCount}/2000
        </div>
      </div>

      {/* Platform toggle */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          margin: '1rem 0',
          flexWrap: 'wrap',
        }}
      >
        {PLATFORM_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`chip${platform === opt.value ? ' active' : ''}`}
            onClick={() => setPlatform(opt.value)}
          >
            <span>{opt.icon}</span>
            <span>{opt.label}</span>
          </button>
        ))}
      </div>

      {/* Generate button */}
      <button
        className="btn-primary"
        onClick={handleGenerate}
        disabled={!input.trim() || loading || isOverLimit}
        style={{ width: '100%', justifyContent: 'center' }}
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
            Generating...
          </>
        ) : (
          <>✨ Generate ({platform === 'both' ? 'LinkedIn + X' : platform === 'linkedin' ? 'LinkedIn' : 'X / Twitter'})</>
        )}
      </button>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
        ⌘ + Enter to generate
      </div>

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

      {/* Loading skeleton */}
      {loading && (
        <>
          {(platform === 'linkedin' || platform === 'both') && <ShimmerCard />}
          {(platform === 'twitter' || platform === 'both') && <ShimmerCard />}
        </>
      )}

      {/* Outputs */}
      {!loading && hasGenerated && (
        <>
          {(platform === 'linkedin' || platform === 'both') && outputs.linkedin && (
            <OutputCard
              platform="LinkedIn"
              icon="💼"
              content={outputs.linkedin}
              onContentChange={(val) => setOutputs((o) => ({ ...o, linkedin: val }))}
              onSendToVisuals={onSendToVisuals}
            />
          )}
          {(platform === 'twitter' || platform === 'both') && outputs.twitter && (
            <OutputCard
              platform="X / Twitter"
              icon="𝕏"
              content={outputs.twitter}
              onContentChange={(val) => setOutputs((o) => ({ ...o, twitter: val }))}
              onSendToVisuals={onSendToVisuals}
            />
          )}
        </>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
