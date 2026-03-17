'use client'
import React from 'react'
import { cn } from '@/lib/utils'
import { ShimmerButton } from '@/components/ui/shimmer-button'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center py-16 px-8 text-center rounded-2xl', className)}
      style={{ border: '1px dashed var(--border)', background: 'var(--bg-card)' }}
    >
      {icon && (
        <div className="flex items-center justify-center rounded-2xl mb-5"
          style={{ width: 52, height: 52, background: 'var(--bg-muted)', color: 'var(--text-muted)', border: '1px solid var(--border)', flexShrink: 0 }}>
          {icon}
        </div>
      )}
      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, letterSpacing: '-0.015em', color: 'var(--text-primary)', marginBottom: '0.4rem', lineHeight: 1.2 }}>
        {title}
      </h3>
      {description && (
        <p className="max-w-xs" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>
          {description}
        </p>
      )}
      {action && (
        <div className="mt-5">
          <ShimmerButton onClick={action.onClick} style={{ borderRadius: 10, fontSize: 14 }}>
            {action.label}
          </ShimmerButton>
        </div>
      )}
    </div>
  )
}
