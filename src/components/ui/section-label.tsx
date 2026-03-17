import React from 'react'

interface SectionLabelProps {
  children: React.ReactNode
  count?: number
  action?: React.ReactNode
}

/**
 * Sub-section label with copper left-dot accent.
 * Used above tables, card groups, and list sections.
 */
export function SectionLabel({ children, count, action }: SectionLabelProps) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <div
          style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: 'var(--accent-primary)', flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            letterSpacing: '-0.01em',
          }}
        >
          {children}
        </span>
        {count !== undefined && (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              background: 'var(--bg-muted)',
              padding: '1px 7px',
              borderRadius: '99px',
              border: '1px solid var(--border)',
            }}
          >
            {count}
          </span>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
