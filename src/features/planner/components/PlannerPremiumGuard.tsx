'use client'
/**
 * PlannerPremiumGuard — wraps planner Pro features.
 * Shows a locked upgrade prompt when the planner is on the free plan.
 * Does NOT implement payment logic.
 */
import type { ReactNode } from 'react'
import Link from 'next/link'
import { Lock, Sparkles, TrendingUp, Users, Calendar, BarChart3, FileText } from 'lucide-react'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { useIsPro } from '@/hooks/useIsPro'

type PlannerProFeature =
  | 'multi_wedding'
  | 'analytics'
  | 'clients'
  | 'calendar'
  | 'team'
  | 'reports'
  | 'vendor_system'
  | 'automation'

const FEATURE_META: Record<PlannerProFeature, { name: string; desc: string; icon: React.ElementType }> = {
  multi_wedding:  { name: 'Multiple weddings',     desc: 'Manage unlimited wedding clients simultaneously.', icon: Calendar },
  analytics:      { name: 'Planner analytics',     desc: 'Revenue tracking, business insights, and performance metrics.', icon: BarChart3 },
  clients:        { name: 'Client CRM',            desc: 'Full client profiles, notes, and relationship management.', icon: Users },
  calendar:       { name: 'Planner calendar',      desc: 'All your weddings on one timeline — never double-book.', icon: Calendar },
  team:           { name: 'Team management',       desc: 'Add co-planners and coordinators, assign weddings.', icon: Users },
  reports:        { name: 'Reports & exports',     desc: 'Generate wedding summaries, financial reports, and client lists.', icon: FileText },
  vendor_system:  { name: 'Vendor management',     desc: 'Full vendor database with assignment across weddings.', icon: TrendingUp },
  automation:     { name: 'Task automation',       desc: 'Auto-generate task timelines from wedding date.', icon: Sparkles },
}

interface Props {
  feature: PlannerProFeature
  children: ReactNode
  ghostContent?: ReactNode
}

export function PlannerPremiumGuard({ feature, children, ghostContent }: Props) {
  const isPro = useIsPro()

  if (isPro) return <>{children}</>

  const meta = FEATURE_META[feature]
  const Icon = meta.icon

  // Ghost preview mode — blurred content behind upgrade overlay
  if (ghostContent) {
    return (
      <div style={{ position: 'relative' }}>
        <div style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none', opacity: 0.5 }}>
          {ghostContent}
        </div>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24,
          background: 'color-mix(in srgb, var(--bg-primary) 85%, transparent)',
          backdropFilter: 'blur(2px)',
        }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--accent-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div style={{ textAlign: 'center', maxWidth: 280 }}>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{meta.name}</p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 16 }}>{meta.desc}</p>
          </div>
          <Link href="/planner/upgrade" style={{ textDecoration: 'none' }}>
            <ShimmerButton style={{ borderRadius: 10, fontSize: 13 }}>
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Unlock — ₹149/month
            </ShimmerButton>
          </Link>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            less than ₹5/day
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center max-w-md mx-auto animate-slide-up">
      {/* Lock badge */}
      <div
        className="relative flex items-center justify-center rounded-2xl mb-6"
        style={{ width: 80, height: 80, background: 'var(--accent-muted)' }}
      >
        <Icon className="h-8 w-8" style={{ color: 'var(--accent-primary)' }} />
        <div
          className="absolute -bottom-2 -right-2 rounded-full flex items-center justify-center"
          style={{ width: 28, height: 28, background: 'var(--bg-card)', border: '2px solid var(--border)' }}
        >
          <Lock className="h-3.5 w-3.5" style={{ color: 'var(--warning)' }} />
        </div>
      </div>

      <h2 style={{
        fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600,
        letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '0.5rem'
      }}>
        {meta.name}
      </h2>
      <p style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.9rem',
        color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '2rem'
      }}>
        {meta.desc}
      </p>

      {/* Upgrade pill */}
      <div className="rounded-2xl border p-5 w-full mb-5"
        style={{ background: 'color-mix(in srgb, var(--accent-primary) 5%, var(--bg-card))', borderColor: 'color-mix(in srgb, var(--accent-primary) 25%, transparent)' }}>
        <div className="flex items-center gap-2 justify-center mb-3">
          <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
            Vivaha Planner Pro
          </span>
        </div>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Unlock all planner features — analytics, CRM, team management, cross-wedding calendar, reports, and unlimited clients.
        </p>
        <Link href="/planner/upgrade"
          className="flex items-center justify-center gap-2 w-full h-10 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
          style={{ background: 'var(--accent-primary)', color: '#fff', textDecoration: 'none', fontFamily: 'var(--font-sans)' }}>
          <Sparkles className="h-3.5 w-3.5" />
          Upgrade to Planner Pro
        </Link>
      </div>

      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        Free plan includes 1 wedding, 10 vendors, and all core planning tools.
      </p>
    </div>
  )
}
