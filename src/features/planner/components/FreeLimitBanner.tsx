'use client'
/**
 * FreeLimitBanner — inline warning showing free tier limit usage.
 * Appears at the top of pages that have hard limits (weddings, vendors).
 * Disappears entirely for Pro users.
 */
import Link from 'next/link'
import { AlertCircle, Sparkles } from 'lucide-react'
import { useIsPro } from '@/hooks/useIsPro'

interface Props {
  resource: 'weddings' | 'vendors'
  used: number
  limit: number
}

export function FreeLimitBanner({ resource, used, limit }: Props) {
  const isPro = useIsPro()

  if (isPro) return null

  const pct = Math.round((used / limit) * 100)
  const isAtLimit = used >= limit
  const isNearLimit = pct >= 80

  if (!isNearLimit) return null

  const label = resource === 'weddings' ? 'active weddings' : 'vendors'

  return (
    <div
      className="flex items-start gap-3 rounded-2xl px-4 py-3.5 border mb-4 animate-slide-up"
      style={{
        background: isAtLimit
          ? 'color-mix(in srgb, var(--danger) 6%, transparent)'
          : 'color-mix(in srgb, var(--warning) 6%, transparent)',
        borderColor: isAtLimit ? 'var(--danger)' : 'var(--warning)',
      }}
    >
      <AlertCircle
        className="h-4 w-4 mt-0.5 flex-shrink-0"
        style={{ color: isAtLimit ? 'var(--danger)' : 'var(--warning)' }}
      />
      <div className="flex-1 min-w-0">
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500,
          color: isAtLimit ? 'var(--danger)' : 'var(--warning)',
          marginBottom: '0.125rem',
        }}>
          {isAtLimit
            ? `Free plan limit reached — ${used}/${limit} ${label} used`
            : `Approaching free plan limit — ${used}/${limit} ${label} used`
          }
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {isAtLimit
            ? `Upgrade to Planner Pro to add unlimited ${label}.`
            : `You can add ${limit - used} more ${resource === 'weddings' ? 'wedding' : 'vendor'}${limit - used !== 1 ? 's' : ''} on the free plan.`
          }
        </p>
      </div>
      <Link
        href="/planner/upgrade"
        className="flex items-center gap-1.5 flex-shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
        style={{ background: 'var(--accent-primary)', color: '#fff', textDecoration: 'none', fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap' }}
      >
        <Sparkles className="h-3 w-3" />
        Upgrade
      </Link>
    </div>
  )
}
