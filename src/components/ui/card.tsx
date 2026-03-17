/* ─────────────────────────────────────────────────────────────────
   components/ui/Card.tsx
───────────────────────────────────────────────────────────────── */
import React, { HTMLAttributes, forwardRef, useEffect, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('surface p-5 shadow-card', className)}
      {...props}
    />
  )
)
Card.displayName = 'Card'

const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex items-center justify-between mb-4', className)} {...props} />
  )
)
CardHeader.displayName = 'CardHeader'

const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('font-display text-lg font-semibold text-[var(--text-primary)]', className)} {...props} />
  )
)
CardTitle.displayName = 'CardTitle'

export { Card, CardHeader, CardTitle }

/* ─────────────────────────────────────────────────────────────────
   components/ui/Badge.tsx
───────────────────────────────────────────────────────────────── */
import { cva, type VariantProps } from 'class-variance-authority'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default:   'bg-[var(--accent-muted)] text-[var(--accent-primary)]',
        success:   '',
        warning:   '',
        error:     '',
        info:      '',
        muted:     'bg-[var(--bg-muted)] text-[var(--text-muted)]',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const BADGE_STYLES: Record<string, React.CSSProperties> = {
  success: { background: 'color-mix(in srgb, var(--success) 12%, transparent)', color: 'var(--success)' },
  warning: { background: 'color-mix(in srgb, var(--warning) 12%, transparent)', color: 'var(--warning)' },
  error:   { background: 'color-mix(in srgb, var(--danger) 12%, transparent)',  color: 'var(--danger)'  },
  info:    { background: 'color-mix(in srgb, var(--info) 12%, transparent)',    color: 'var(--info)'    },
}

function Badge({ className, variant, style, ...props }: BadgeProps & { style?: React.CSSProperties }) {
  const tokenStyle = variant && BADGE_STYLES[variant] ? BADGE_STYLES[variant] : {}
  return <span className={cn(badgeVariants({ variant }), className)} style={{ ...tokenStyle, ...style }} {...props} />
}

export { Badge, badgeVariants }
