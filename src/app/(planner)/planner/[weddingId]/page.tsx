'use client'
import Link from 'next/link'
import {
  Users, Wallet, CheckSquare, Calendar, ArrowRight,
  BedDouble, Building2, UserCog, Activity, TrendingUp,
} from 'lucide-react'
import { useWeddingContext } from '@/context/WeddingContext'
import { useGuests } from '@/hooks/useGuests'
import { useTasks } from '@/hooks/useTasks'
import { useBudget } from '@/hooks/useBudget'
import { useEvents } from '@/hooks/useEvents'
import { useAuth } from '@/hooks/useAuth'
import { SectionLabel } from '@/components/ui/section-label'
import { PageHeader } from '@/components/ui/page-header'
import { MagicCard } from '@/components/ui/magic-card'
import { ActivityFeedWidget } from '@/features/activity/components/ActivityFeedWidget'
import { formatCurrency, formatCompactCurrency, daysUntil } from '@/lib/utils'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { BorderBeam } from '@/components/ui/border-beam'
import { useParams } from 'next/navigation'

export default function PlannerWeddingOverview() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { wedding, isLoading } = useWeddingContext()
  const { user } = useAuth()
  const { guests } = useGuests(weddingId)
  const { tasks, completedCount } = useTasks(weddingId)
  const { summary } = useBudget(weddingId)
  const { events } = useEvents(weddingId)

  const base = `/planner/${weddingId}`
  const days = wedding ? daysUntil(wedding.date) : null
  const confirmed = guests.filter(g => g.rsvpStatus === 'confirmed').length
  const upcoming  = events
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
    .slice(0, 2)
  const progress  = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  const QUICK_LINKS = [
    { href: `${base}/guests`,        label: 'Guests',        icon: Users,      value: guests.length,     accent: 'muted'    },
    { href: `${base}/events`,        label: 'Events',        icon: Calendar,   value: events.length,     accent: 'info'     },
    { href: `${base}/tasks`,         label: 'Tasks',         icon: CheckSquare,value: tasks.length,       accent: 'warning'  },
    { href: `${base}/budget`,        label: 'Budget',        icon: Wallet,     value: summary ? formatCompactCurrency(summary.totalBudget) : '—', accent: 'success' },
    { href: `${base}/vendors`,       label: 'Vendors',       icon: Building2,  value: '→',               accent: 'muted'    },
    { href: `${base}/accommodation`, label: 'Stays',         icon: BedDouble,  value: '→',               accent: 'muted'    },
  ] as const

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <div className="skeleton rounded-2xl h-24 w-full" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-24" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto animate-slide-up">

      <PageHeader
        title={wedding?.name ?? 'Wedding'}
        subtitle={wedding?.coupleNames}
        decoration={
          days !== null && days >= 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 600, color: 'var(--info)', lineHeight: 1, letterSpacing: '-0.03em' }}>
                {days === 0 ? 'Today' : `${days}d`}
              </span>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {days === 0 ? ' Wedding day!' : 'to go'}
              </span>
            </div>
          ) : null
        }
      />

      {/* Compact stat row — planner style */}
      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 10, marginBottom: 20 }}>
        {[
          { label: 'Confirmed', value: confirmed, color: 'var(--success)' },
          { label: 'Spent', value: summary ? formatCompactCurrency(summary.totalSpent) : '—', color: summary && summary.totalBudget > 0 && summary.totalSpent / summary.totalBudget > 0.9 ? 'var(--danger)' : 'var(--warning)' },
          { label: 'Tasks done', value: `${progress}%`, color: 'var(--info)' },
          { label: 'Ceremonies', value: events.length, color: 'var(--text-secondary)' },
        ].map(s => (
          <div key={s.label} style={{
            padding: '10px 14px', borderRadius: 10,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderTop: `2px solid ${s.color}`,
          }}>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: 4 }}>
              {s.label}
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1.35rem', fontWeight: 600,
              color: 'var(--text-primary)', lineHeight: 1 }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5">

          {/* Next events */}
          {upcoming.length > 0 && (
            <div>
              <SectionLabel count={upcoming.length}>Next up</SectionLabel>
              <div className="space-y-2">
                {upcoming.map(ev => (
                  <div key={ev.id} className="flex items-center gap-3 rounded-2xl border px-4 py-3"
                    style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <div className="flex items-center justify-center rounded-xl"
                      style={{ width: 40, height: 40, background: 'color-mix(in srgb, var(--info) 10%, transparent)', flexShrink: 0 }}>
                      <Calendar className="h-4 w-4" style={{ color: 'var(--info)' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ev.name}</p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(ev.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                        {ev.venue ? ` · ${ev.venue}` : ''}
                      </p>
                    </div>
                    <Link href={`${base}/events`} style={{ color: 'var(--info)', display: 'flex' }}>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick links grid — planner uses this as a control panel */}
          <div>
            <SectionLabel>Sections</SectionLabel>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {QUICK_LINKS.map(({ href, label, icon: Icon, value }) => (
                <Link key={href} href={href} style={{ textDecoration: 'none' }}>
                  <MagicCard
                    className="rounded-2xl border h-full transition-all hover:-translate-y-0.5 hover:shadow-md"
                    style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: 8 }}
                    gradientColor="var(--info)"
                    gradientOpacity={0.04}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center justify-center rounded-xl"
                        style={{ width: 34, height: 34, background: 'color-mix(in srgb, var(--info) 10%, transparent)' }}>
                        <Icon className="h-4 w-4" style={{ color: 'var(--info)' }} />
                      </div>
                      <ArrowRight className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                    </div>
                    <div>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {typeof value === 'number' ? value : value}
                      </p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</p>
                    </div>
                  </MagicCard>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div>
          <SectionLabel>Activity</SectionLabel>
          <ActivityFeedWidget weddingId={weddingId} basePath="/planner" limit={8} />
        </div>
      </div>
    </div>
  )
}
