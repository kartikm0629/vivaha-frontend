import React from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  meta?: React.ReactNode
  decoration?: React.ReactNode
}

export function PageHeader({ title, subtitle, action, meta, decoration }: PageHeaderProps) {
  return (
    <div
      className="flex items-start justify-between gap-4 flex-wrap mb-6 rounded-2xl"
      style={{
        backgroundImage: 'var(--jali-pattern)',
        backgroundSize: '60px 60px',
        padding: '1.25rem 1.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'var(--bg-card)',
          opacity: 0.965,
          borderRadius: 'inherit',
          border: '1px solid var(--border)',
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(1.6rem, 3vw, 2.25rem)',
            fontWeight: 600,
            letterSpacing: '-0.025em',
            lineHeight: 1.1,
            color: 'var(--text-primary)',
            marginBottom: subtitle || meta ? '0.25rem' : 0,
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            {subtitle}
          </p>
        )}
        {meta && <div className="mt-1.5">{meta}</div>}
      </div>

      {decoration && (
        <div style={{ position: 'relative', zIndex: 1, flexShrink: 0, pointerEvents: 'none', userSelect: 'none' }}>
          {decoration}
        </div>
      )}

      {action && (
        <div style={{ position: 'relative', zIndex: 1, flexShrink: 0, paddingTop: '0.25rem' }}>
          {action}
        </div>
      )}
    </div>
  )
}
