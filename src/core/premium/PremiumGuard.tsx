'use client'
import { type ReactNode } from 'react'
import { Lock, Sparkles, Building2, Bell, GitCompare, ListFilter, CalendarCheck, Mic, SplitSquareVertical, Share2, Shield } from 'lucide-react'
import { GlowButton } from '@/components/ui/GlowButton'
import { usePremiumAccess, type PremiumFeature } from './usePremiumAccess'

interface PremiumGuardProps {
  feature: PremiumFeature
  children: ReactNode
  /** Show blurred ghost preview instead of full-screen empty wall */
  ghostContent?: ReactNode
  forcePreview?: boolean
}

const FEATURE_META: Record<PremiumFeature, {
  name: string
  desc: string
  Icon: React.ElementType
}> = {
  vendors: {
    name: 'Vendor Management',
    desc: 'Unlock unlimited vendors · Compare side-by-side · Get your partner\'s input',
    Icon: Building2,
  },
  notifications: {
    name: 'Smart Reminders',
    desc: 'Task and event reminders delivered where you actually read them.',
    Icon: Bell,
  },
  vendor_shortlist: {
    name: 'Vendor Shortlist',
    desc: 'Shortlist favourites and send a "your turn" prompt to your partner.',
    Icon: ListFilter,
  },
  vendor_compare: {
    name: 'Vendor Comparison',
    desc: 'Compare up to 3 vendors side-by-side on price, inclusions, and ratings.',
    Icon: GitCompare,
  },
  planning_session: {
    name: 'Planning Session',
    desc: 'Generate a joint agenda from your live data. Share as a WhatsApp message.',
    Icon: CalendarCheck,
  },
  voice_notes: {
    name: 'Voice Notes',
    desc: 'Leave voice notes on any vendor, task, or guest record.',
    Icon: Mic,
  },
  budget_split: {
    name: 'Budget Split',
    desc: 'Track which family is contributing to which expense.',
    Icon: SplitSquareVertical,
  },
  event_share_page: {
    name: 'Guest Info Page',
    desc: 'A shareable link your guests can open — no app, no login. All ceremonies, venues, and hotel details in one place.',
    Icon: Share2,
  },
  coordinator_role: {
    name: 'Coordinator Role',
    desc: 'Invite a coordinator with limited access — they see only what they need.',
    Icon: Shield,
  },
}

/** Small lock badge for inline use on individual locked elements */
export function InlineLockBadge() {
  return (
    <div
      className="absolute -top-1 -right-1 flex items-center justify-center rounded-full"
      style={{ width: 16, height: 16, background: 'var(--bg-card)', border: '1.5px solid var(--border-strong)' }}
    >
      <Lock style={{ width: 8, height: 8, color: 'var(--warning)' }} />
    </div>
  )
}

export function PremiumGuard({ feature, children, ghostContent, forcePreview = false }: PremiumGuardProps) {
  const { hasAccess } = usePremiumAccess(feature)

  if (!forcePreview && hasAccess) return <>{children}</>

  const { name, desc, Icon } = FEATURE_META[feature]

  // Blurred preview overlay — when ghost content is provided
  if (ghostContent) {
    return (
      <div className="relative overflow-hidden rounded-2xl">
        <div style={{ filter: 'blur(3px)', pointerEvents: 'none', userSelect: 'none', opacity: 0.6 }}>
          {ghostContent}
        </div>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ background: 'var(--premium-overlay-bg)', backdropFilter: 'blur(2px)' }}
        >
          <div className="text-center max-w-xs p-6">
            <div
              className="flex items-center justify-center rounded-2xl mx-auto mb-4"
              style={{ width: 48, height: 48, background: 'var(--accent-muted)' }}
            >
              <Icon className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              {name}
            </h3>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 6, marginBottom: 20, lineHeight: 1.6 }}>
              {desc}
            </p>
            <a href="/upgrade" style={{ textDecoration: 'none' }}>
              <GlowButton style={{ borderRadius: 10, fontSize: 13 }}>
                Unlock — ₹149/month
              </GlowButton>
            </a>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 10 }}>
              less than ₹5/day
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Full-screen empty wall — fallback when no ghost content
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center max-w-sm mx-auto animate-slide-up">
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

      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
        {name}
      </h2>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '2rem' }}>
        {desc}
      </p>

      <a href="/upgrade" style={{ textDecoration: 'none' }}>
        <GlowButton style={{ borderRadius: 12, fontSize: 14, fontWeight: 600, marginBottom: '1rem' }}>
          <Sparkles className="h-4 w-4 mr-1.5" />
          Unlock — ₹149/month
        </GlowButton>
      </a>

      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        Free plan includes guests, tasks, budget, events and shagun.
      </p>
    </div>
  )
}
