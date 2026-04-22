import { useState } from 'react'
import ContentGenerator from './components/ContentGenerator'
import ReplyGenerator from './components/ReplyGenerator'
import VisualCardGenerator from './components/VisualCardGenerator'
import SchedulePlanner from './components/SchedulePlanner'
import GrowthTips from './components/GrowthTips'
import PostQueue from './components/PostQueue'

const TABS = [
  { id: 'content', label: 'Content', icon: '✍️' },
  { id: 'replies', label: 'Replies', icon: '💬' },
  { id: 'visuals', label: 'Visuals', icon: '🎨' },
  { id: 'schedule', label: 'Schedule', icon: '📅' },
  { id: 'queue', label: 'X Feed', icon: '𝕏' },
  { id: 'tips', label: 'Tips', icon: '🚀' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('content')
  const [prefilledContent, setPrefilledContent] = useState('')
  const [visualText, setVisualText] = useState('')

  function handleSendToVisuals(text) {
    setVisualText(text)
    setActiveTab('visuals')
  }

  function handleScheduleSelect(theme) {
    setPrefilledContent(theme)
    setActiveTab('content')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'rgba(10,15,30,0.9)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: '0 auto',
            padding: '1rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, var(--teal), var(--amber))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1rem',
              }}
            >
              🌱
            </div>
            <div>
              <div
                style={{
                  fontFamily: '"DM Serif Display", Georgia, serif',
                  fontSize: '1.1rem',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                ChildBloom Brand Agent
                <span
                  className="pulse-dot"
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'var(--teal)',
                  }}
                />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                AI-powered personal brand engine
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span
              style={{
                padding: '0.25rem 0.625rem',
                borderRadius: '9999px',
                background: 'rgba(13,148,136,0.1)',
                border: '1px solid rgba(13,148,136,0.3)',
                color: 'var(--teal-light)',
                fontWeight: 500,
              }}
            >
              Kerala, India
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '1.5rem' }}>
        {/* Tab Navigation */}
        <div className="tab-nav" style={{ marginBottom: '2rem' }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="fade-in" key={activeTab}>
          {activeTab === 'content' && (
            <ContentGenerator
              prefilled={prefilledContent}
              onClearPrefilled={() => setPrefilledContent('')}
              onSendToVisuals={handleSendToVisuals}
            />
          )}
          {activeTab === 'replies' && <ReplyGenerator />}
          {activeTab === 'visuals' && (
            <VisualCardGenerator initialText={visualText} />
          )}
          {activeTab === 'schedule' && (
            <SchedulePlanner onSelectDay={handleScheduleSelect} />
          )}
          {activeTab === 'queue' && <PostQueue />}
          {activeTab === 'tips' && <GrowthTips />}
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '1.25rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.75rem',
        }}
      >
        ChildBloom Brand Agent — Built for founders who ship with intention
      </footer>
    </div>
  )
}
