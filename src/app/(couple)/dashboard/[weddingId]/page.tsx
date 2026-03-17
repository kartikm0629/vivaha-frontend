'use client'
import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import {
  Users, Wallet, CheckSquare, Calendar, ArrowRight,
  BedDouble, Gift, UserCog, Activity, Sparkles,
  MapPin, AlertCircle, CalendarCheck,
} from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { AnimatedGradientText } from '@/components/ui/animated-gradient-text'
import { SparklesText } from '@/components/ui/sparkles'
import { BorderBeam } from '@/components/ui/border-beam'
import { useWeddingContext } from '@/context/WeddingContext'
import { useIsPro } from '@/hooks/useIsPro'
import { InlineLockBadge } from '@/core/premium/PremiumGuard'
import { useGuests } from '@/hooks/useGuests'
import { useTasks } from '@/hooks/useTasks'
import { useBudget } from '@/hooks/useBudget'
import { useEvents } from '@/hooks/useEvents'
import { useVendors } from '@/features/vendors/hooks/useVendors'
import { formatCompactCurrency, daysUntil } from '@/lib/utils'
import { ActivityFeedWidget } from '@/features/activity/components/ActivityFeedWidget'
import { CeremonyRail } from '@/components/events/CeremonyRail'
import { EVENT_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useParams } from 'next/navigation'

// ─── Event palette ────────────────────────────────────────────────────────────
const EC: Record<string, { dot: string; bg: string; text: string; grad: string }> = {
  mehendi:   { dot: '#16a34a', bg: 'rgba(22,163,74,0.10)',   text: '#16a34a', grad: 'rgba(22,163,74,0.06)'   },
  haldi:     { dot: '#ca8a04', bg: 'rgba(202,138,4,0.10)',   text: '#ca8a04', grad: 'rgba(202,138,4,0.06)'   },
  sangeet:   { dot: '#7c3aed', bg: 'rgba(124,58,237,0.10)',  text: '#7c3aed', grad: 'rgba(124,58,237,0.06)'  },
  ceremony:  { dot: '#c44320', bg: 'rgba(196,67,32,0.10)',   text: '#c44320', grad: 'rgba(196,67,32,0.06)'   },
  reception: { dot: '#1d4ed8', bg: 'rgba(29,78,216,0.10)',   text: '#1d4ed8', grad: 'rgba(29,78,216,0.06)'   },
  custom:    { dot: '#64748b', bg: 'rgba(100,116,139,0.10)', text: '#64748b', grad: 'rgba(100,116,139,0.06)' },
}

function daysLabel(d: number) {
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  if (d < 0)  return `${Math.abs(d)}d ago`
  return `in ${d}d`
}

// ─── Mini ring SVG ────────────────────────────────────────────────────────────
function MiniRing({ pct, color, size = 32 }: { pct: number; color: string; size?: number }) {
  const r = size * 0.38
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={size * 0.09}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={size * 0.09}
        strokeDasharray={`${Math.max(pct,0.02) * c} ${c}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease-out' }}
      />
    </svg>
  )
}

// ─── Booking warning windows ─────────────────────────────────────────────────
const BOOKING_WINDOWS: Record<string, { label: string; warnDays: number; windowMonths: number }> = {
  photographer: { label: 'Photography',    warnDays: 270, windowMonths: 9 },
  caterer:      { label: 'Catering',       warnDays: 240, windowMonths: 8 },
  venue:        { label: 'Venue',          warnDays: 300, windowMonths: 10 },
  decorator:    { label: 'Decorator',      warnDays: 180, windowMonths: 6 },
  mehendi:      { label: 'Mehendi artist', warnDays: 90,  windowMonths: 3 },
}

// ─── Planning arc phase strip ─────────────────────────────────────────────────
function PlanningArcStrip({ days, base, isOnTrack }: { days: number | null; base: string; isOnTrack?: boolean }) {
  if (days === null || days <= 0) return null

  const phases = [
    { min: 270, label: 'Lock the big three',  desc: 'Venue, caterer, photographer first' },
    { min: 180, label: 'Sort the vendors',    desc: 'Remaining vendor categories' },
    { min: 90,  label: 'Guest list & invites',desc: 'RSVPs, invitations, accommodation' },
    { min: 30,  label: 'Finalize everything', desc: 'Outfits, mehendi, payments' },
    { min: 0,   label: 'The final sprint',    desc: 'Day-of logistics only' },
  ]

  const phase = phases.find(p => days >= p.min) ?? phases[phases.length - 1]
  const idx   = phases.indexOf(phase)
  const pct   = Math.round(((phases.length - 1 - idx) / (phases.length - 1)) * 100)

  return (
    <Link href={`${base}/tasks`} style={{ textDecoration: 'none' }}>
      <div
        className="rounded-2xl border p-4 transition-all hover:-translate-y-0.5"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
            Current phase
          </span>
          <ArrowRight className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
        </div>
        <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {phase.label}
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2, marginBottom: 10 }}>
          {phase.desc}
        </p>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, background: 'var(--accent-primary)', transition: 'width 600ms cubic-bezier(0.2, 0, 0, 1)', animation: isOnTrack ? 'progressPulse 2.5s ease-in-out infinite' : undefined }}
          />
        </div>
      </div>
    </Link>
  )
}

export default function OverviewPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { wedding, isLoading } = useWeddingContext()

  const { guests } = useGuests(weddingId)
  const { tasks, completedCount, pendingCount } = useTasks(weddingId)
  const { summary, isLoading: budgetLoading } = useBudget(weddingId)
  const { events } = useEvents(weddingId)
  const { vendors } = useVendors(weddingId)
  const base = `/dashboard/${weddingId}`
  const isPro = useIsPro()

  const days       = wedding ? daysUntil(wedding.date) : null
  const confirmed  = guests.filter(g => g.rsvpStatus === 'confirmed').length
  const pending    = guests.filter(g => g.rsvpStatus === 'pending').length
  const declined   = guests.filter(g => g.rsvpStatus === 'declined').length
  const inProgress = tasks.filter(t => t.status === 'in_progress').length
  const totalTasks = pendingCount + inProgress + completedCount

  const upcoming = useMemo(() =>
    events.filter(e => new Date(e.date) >= new Date())
      .sort((a, b) => +new Date(a.date) - +new Date(b.date))
      .slice(0, 5),
  [events])

  const isNewWedding = guests.length === 0 && tasks.length === 0 && events.length === 0

  const spentPct  = summary?.totalBudget ? Math.min((summary.totalSpent / summary.totalBudget) * 100, 100) : 0
  const budgetColor = spentPct > 90 ? 'var(--danger)' : spentPct > 75 ? 'var(--warning)' : 'var(--success)'
  const confirmPct  = guests.length > 0 ? confirmed / guests.length : 0
  const taskPct     = totalTasks > 0 ? completedCount / totalTasks : 0

  // Countdown ring progress (filled = time elapsed since creation)
  const ringProgress = useMemo(() => {
    if (!wedding || days === null || days <= 0) return 0
    const wDate = new Date(wedding.date).setHours(0,0,0,0)
    const cDate = wedding.createdAt ? new Date(wedding.createdAt).setHours(0,0,0,0) : wDate - 365 * 86400000
    const total = Math.max((wDate - cDate) / 86400000, 1)
    return Math.max(total - days, 0) / total
  }, [wedding, days])

  const circ = 2 * Math.PI * 38 // r=38 for the large ring

  const QUICK_LINKS = [
    { href: `${base}/accommodation`, label: 'Accommodation', icon: BedDouble, color: '#1d6fa4', bg: 'rgba(29,111,164,0.10)', isPro: false },
    { href: `${base}/shagun`,        label: 'Shagun',        icon: Gift,      color: '#7c3aed', bg: 'rgba(124,58,237,0.10)', isPro: false },
    { href: `${base}/members`,       label: 'Members',       icon: UserCog,   color: '#2d7a4f', bg: 'rgba(45,122,79,0.10)', isPro: false },
    { href: `${base}/activity`,      label: 'Activity log',  icon: Activity,  color: '#b45309', bg: 'rgba(180,83,9,0.10)', isPro: false },
    { href: `${base}/planning-session`, label: 'Plan together',  icon: CalendarCheck, color: '#7c3aed', bg: 'rgba(124,58,237,0.10)', isPro: true  },
  ]

  const ONBOARDING = [
    { label: 'Add first event', href: `${base}/events`, done: events.length > 0,      icon: Calendar    },
    { label: 'Invite guests',   href: `${base}/guests`, done: guests.length > 0,      icon: Users       },
    { label: 'Set budget',      href: `${base}/budget`, done: !!summary?.totalBudget, icon: Wallet      },
    { label: 'Create tasks',    href: `${base}/tasks`,  done: tasks.length > 0,       icon: CheckSquare },
  ]

  // Fix 6: Booking warnings — real vendor data
  const bookingWarnings = useMemo(() => {
    if (!wedding || days === null || days <= 0) return []
    const bookedCats = new Set(
      vendors.filter(v => v.status === 'booked').map(v => v.category)
    )
    return Object.entries(BOOKING_WINDOWS)
      .filter(([cat, w]) => {
        const isOverdue = days <= w.warnDays
        const isBooked  = bookedCats.has(cat as import('@/features/vendors/types/vendor.types').VendorCategory)
        return isOverdue && !isBooked
      })
      .map(([, w]) => w.label)
  }, [vendors, wedding, days])

  const noOverdue = tasks.filter(t =>
    t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date()
  ).length === 0
  const isOnTrack = bookingWarnings.length === 0 && noOverdue && tasks.length > 0

  if (isLoading) return (
    <div className="flex flex-col gap-5 p-4 md:p-6 max-w-5xl mx-auto">
      <div className="skeleton rounded-3xl h-40 w-full" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_,i) => <div key={i} className="skeleton rounded-2xl h-28" />)}
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6 max-w-5xl mx-auto">

      {/* ━━━ HERO ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div
        className="relative rounded-3xl overflow-hidden animate-slide-up"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        {days === 0 && <BorderBeam duration={3.5} colorFrom="var(--accent-primary)" colorTo="#fbbf24" />}

        {/* Jali texture overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '48px 48px' }}
          aria-hidden />

        {/* Gradient stripe at top */}
        <div className="h-1.5 w-full" style={{
          background: 'linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 25%, #fbbf24 50%, var(--accent-secondary) 75%, var(--accent-primary) 100%)',
          backgroundSize: '300% 100%',
          animation: 'shimmerStripe 8s ease-in-out infinite',
        }} />

        <div className="relative p-5 md:p-7 flex items-center justify-between gap-6">

          {/* Left: text content */}
          <div className="flex-1 min-w-0">
            {/* Status pill */}
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3"
              style={{
                background: days === 0 ? 'var(--accent-muted)' : days !== null && days < 0 ? 'rgba(45,122,79,0.12)' : 'var(--bg-muted)',
                border: `1px solid ${days === 0 ? 'var(--accent-primary)' : days !== null && days < 0 ? 'rgba(45,122,79,0.4)' : 'var(--border-strong)'}`,
              }}
            >
              <Sparkles
                className={cn('h-3 w-3 flex-shrink-0', days === 0 && 'animate-heartbeat')}
                style={{ color: days !== null && days < 0 ? 'var(--success)' : 'var(--accent-primary)' }}
              />
              <span style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.74rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: days !== null && days < 0 ? 'var(--success)' : 'var(--accent-primary)',
              }}>
                {days === null       ? 'Your wedding'
                : days > 0          ? `${days} days to go`
                : days === 0        ? 'Today is the day! 🎉'
                :                     'Happily married ✨'}
              </span>
            </div>

            {/* Wedding name — the emotional centrepiece */}
            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
              fontWeight: 600,
              letterSpacing: '-0.03em',
              lineHeight: 1.0,
              color: 'var(--text-primary)',
              marginBottom: '0.5rem',
            }}>
              {days !== null && days >= 0 && days <= 7
                ? <SparklesText sparkleCount={5}><AnimatedGradientText>{wedding?.name ?? 'Your wedding'}</AnimatedGradientText></SparklesText>
                : wedding?.name ?? 'Your wedding'
              }
            </h1>

            {/* Date + city row */}
            {wedding && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {new Date(wedding.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
                {wedding.city && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {wedding.city}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: countdown ring (future only) */}
          {days !== null && days > 0 && (
            <div className="flex flex-col items-center gap-2 flex-shrink-0"
              role="img" aria-label={`${days} days until the wedding`}>
              <div className="relative" style={{ width: 96, height: 96 }}>
                {/* Track */}
                <svg width={96} height={96} viewBox="0 0 96 96" className="-rotate-90 absolute inset-0" aria-hidden>
                  <circle cx="48" cy="48" r="38" fill="none" stroke="var(--border)" strokeWidth="5"/>
                  <circle cx="48" cy="48" r="38" fill="none"
                    stroke="var(--accent-primary)" strokeWidth="5"
                    strokeDasharray={`${ringProgress * circ} ${circ}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1.4s cubic-bezier(0.34,1.56,0.64,1)' }}
                  />
                </svg>
                {/* Center content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                  <span style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: days > 99 ? '1.3rem' : '1.75rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    lineHeight: 1,
                    letterSpacing: '-0.04em',
                  }}>
                    {days}
                  </span>
                  <span style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                  }}>
                    days
                  </span>
                </div>
              </div>
              <DiyaIcon
                size={16}
                className="animate-heartbeat"
                style={{ color: 'var(--accent-primary)', opacity: 0.65 }}
                aria-hidden
              />
            </div>
          )}
        </div>
      </div>

      {/* ━━━ STAT CARDS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
        style={{ animationDelay: '60ms' }}
      >
        {/* Budget */}
        <Link href={`${base}/budget`} className="group block animate-slide-up" style={{ animationDelay: '80ms' }}>
          <div className="rounded-2xl border p-4 h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex flex-col gap-0.5">
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Budget
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {budgetLoading ? '—' : summary ? formatCompactCurrency(summary.totalSpent) : '—'}
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  of {summary ? formatCompactCurrency(summary.totalBudget) : '—'}
                </span>
              </div>
              <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--accent-muted)' }}>
                <Wallet className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              </div>
            </div>
            {/* Segmented bar: paid + unpaid */}
            {summary && summary.totalBudget > 0 && (
              <div className="h-1.5 rounded-full overflow-hidden flex gap-px" style={{ background: 'var(--bg-hover)' }}>
                <div style={{ width: `${(summary.totalPaid / summary.totalBudget) * 100}%`, background: 'var(--success)', height: '100%', transition: 'width 1s ease-out', borderRadius: '99px 0 0 99px' }} />
                <div style={{ width: `${Math.max(spentPct - (summary.totalPaid / summary.totalBudget) * 100, 0)}%`, background: budgetColor, height: '100%', opacity: 0.5, transition: 'width 1s ease-out' }} />
              </div>
            )}
            {summary && summary.totalBudget > 0 && (
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '5px' }}>
                {formatCompactCurrency(summary.totalPaid)} paid · {formatCompactCurrency(Math.max(summary.totalSpent - summary.totalPaid, 0))} pending
              </p>
            )}
          </div>
        </Link>

        {/* Guests */}
        <Link href={`${base}/guests`} className="group block animate-slide-up" style={{ animationDelay: '120ms' }}>
          <div className="rounded-2xl border p-4 h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex flex-col gap-0.5">
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Guests
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {guests.length}
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {confirmed} confirmed
                </span>
              </div>
              <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--accent-muted)' }}>
                <Users className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              </div>
            </div>
            {/* Segmented bar: confirmed/pending/declined */}
            {guests.length > 0 ? (
              <div className="h-1.5 rounded-full overflow-hidden flex" style={{ background: 'var(--bg-hover)' }}>
                <div style={{ width: `${(confirmed/guests.length)*100}%`, background: 'var(--success)', height: '100%', transition: 'width 1s ease-out', borderRadius: '99px 0 0 99px' }} />
                <div style={{ width: `${(pending/guests.length)*100}%`, background: 'var(--warning)', height: '100%', transition: 'width 1s ease-out' }} />
                <div style={{ width: `${(declined/guests.length)*100}%`, background: 'var(--danger)', height: '100%', transition: 'width 1s ease-out', opacity: 0.6, borderRadius: '0 99px 99px 0' }} />
              </div>
            ) : <div className="h-1.5 rounded-full" style={{ background: 'var(--bg-hover)' }} />}
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '5px' }}>
              {pending} pending · {declined} declined
            </p>
          </div>
        </Link>

        {/* Tasks */}
        <Link href={`${base}/tasks`} className="group block animate-slide-up" style={{ animationDelay: '160ms' }}>
          <div className="rounded-2xl border p-4 h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex flex-col gap-0.5">
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Tasks
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {pendingCount}
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  pending
                </span>
              </div>
              <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--accent-muted)' }}>
                <CheckSquare className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              </div>
            </div>
            {totalTasks > 0 ? (
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
                <div className="h-full rounded-full animate-progress" style={{ width: `${taskPct * 100}%`, background: 'var(--success)' }} />
              </div>
            ) : <div className="h-1.5 rounded-full" style={{ background: 'var(--bg-hover)' }} />}
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '5px' }}>
              {completedCount} done · {inProgress} in progress
            </p>
          </div>
        </Link>

        {/* Events */}
        <Link href={`${base}/events`} className="group block animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="rounded-2xl border p-4 h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex flex-col gap-0.5">
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Events
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {events.length}
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {upcoming.length > 0 ? `next: ${daysLabel(daysUntil(upcoming[0].date))}` : `${events.length - upcoming.length} past`}
                </span>
              </div>
              {/* Event type colour dots */}
              <div className="flex flex-col gap-1 items-end flex-shrink-0 pt-0.5">
                {events.slice(0, 4).map(e => {
                  const c = EC[e.type] ?? EC.custom
                  return (
                    <div key={e.id} className="flex items-center gap-1.5">
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '9px', color: 'var(--text-muted)', maxWidth: 52, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {e.name}
                      </span>
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.dot }} />
                    </div>
                  )
                })}
                {events.length > 4 && (
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '9px', color: 'var(--text-muted)' }}>+{events.length - 4} more</span>
                )}
              </div>
            </div>
            {/* Progress bar: past vs upcoming */}
            {events.length > 0 && (
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
                <div className="h-full rounded-full animate-progress" style={{
                  width: `${((events.length - upcoming.length) / events.length) * 100}%`,
                  background: 'var(--accent-primary)',
                  opacity: 0.4,
                }} />
              </div>
            )}
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '5px' }}>
              {upcoming.length} upcoming · {events.length - upcoming.length} past
            </p>
          </div>
        </Link>
      </div>

      {/* ━━━ PLANNING ARC + BOOKING WARNINGS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {days !== null && days > 0 && (
        <div className="flex flex-col gap-3">
          <PlanningArcStrip days={days} base={base} isOnTrack={isOnTrack} />
          {bookingWarnings.length > 0 && (
            <div className="flex flex-col gap-2">
              {bookingWarnings.map(label => (
                <div key={label} className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                  style={{ background: 'rgba(180,83,9,0.08)', border: '1px solid rgba(180,83,9,0.2)' }}>
                  <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--warning)' }} />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--warning)' }}>
                    {label} typically books out early — worth prioritising now
                  </span>
                </div>
              ))}
            </div>
          )}
          {(() => {
            const noWarnings = bookingWarnings.length === 0
            const noOverdue = tasks.filter(t =>
              t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date()
            ).length === 0
            const nothingDueThisWeek = tasks.filter(t => {
              if (t.status === 'completed' || !t.dueDate) return false
              return new Date(t.dueDate) <= new Date(Date.now() + 7 * 86400000)
            }).length === 0
            let message = ''
            if (noWarnings && noOverdue && tasks.length > 0) {
              message = nothingDueThisWeek ? 'Nothing due this week — enjoy the break' : "You're on track for this phase"
            }
            if (!message) return null
            return (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: 'rgba(45,122,79,0.08)', border: '1px solid rgba(45,122,79,0.2)', width: 'fit-content' }}>
                <span style={{ fontSize: 10, color: 'var(--success)' }}>✓</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--success)', fontWeight: 500 }}>
                  {message}
                </span>
              </div>
            )
          })()}
        </div>
      )}

      {/* ━━━ ONBOARDING ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {isNewWedding && (
        <div className="rounded-2xl border p-5 animate-slide-up"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', borderLeft: '3px solid var(--accent-primary)', boxShadow: 'var(--shadow-sm)' }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>
            Set up your wedding
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.77rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            4 steps to get started:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ONBOARDING.map((step, i) => (
              <Link key={step.label} href={step.href}
                className="flex items-center gap-2.5 rounded-xl p-3 transition-all hover:-translate-y-0.5"
                style={{
                  background: step.done ? 'color-mix(in srgb, var(--success) 8%, transparent)' : 'var(--bg-muted)',
                  border: `1px solid ${step.done ? 'var(--success)' : 'var(--border)'}`,
                  textDecoration: 'none',
                  animationDelay: `${i * 80}ms`,
                }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: step.done ? 'rgba(45,122,79,0.14)' : 'var(--bg-card)' }}>
                  {step.done
                    ? <span style={{ fontSize: 13, color: 'var(--success)' }}>✓</span>
                    : <step.icon className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
                  }
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.73rem', fontWeight: 500, color: step.done ? 'var(--success)' : 'var(--text-primary)', lineHeight: 1.3 }}>
                  {step.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ━━━ UPCOMING CEREMONIES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {upcoming.length > 0 && (
        <div className="animate-slide-up" style={{ animationDelay: '120ms' }}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full" style={{ background: 'var(--accent-primary)' }} aria-hidden />
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                Upcoming ceremonies
              </span>
            </div>
            <Link href={`${base}/events`} className="flex items-center gap-1 hover:underline"
              style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 500 }}>
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <CeremonyRail events={upcoming} base={base} />
        </div>
      )}

      {/* Post-wedding state */}
      {upcoming.length === 0 && events.length > 0 && (() => {
        const past = [...events].sort((a,b) => +new Date(b.date) - +new Date(a.date))[0]
        const daysAgo = Math.abs(Math.floor((Date.now() - +new Date(past.date)) / 86400000))
        return (
          <div className="rounded-2xl border p-5 text-center animate-slide-up"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
              style={{ background: 'var(--accent-muted)', border: '1px solid var(--accent-primary)' }}>
              <Sparkles className="h-3 w-3" style={{ color: 'var(--accent-primary)' }} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Congratulations
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
              {wedding?.name ?? 'Your wedding'} was {daysAgo} days ago
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              Shagun tracking and final vendor payments continue below.
            </p>
          </div>
        )
      })()}

      {/* ━━━ MORE TOOLS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div className="animate-slide-up" style={{ animationDelay: '180ms' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full" style={{ background: 'var(--accent-primary)' }} aria-hidden />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            More tools
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_LINKS.map(({ href, label, icon: Icon, color, bg, isPro: isProFeature }, i) => (
            <div key={href} style={{ position: 'relative' }}>
              <Link href={isPro || !isProFeature ? href : '#'}
                className="flex items-center gap-3 rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm group"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', textDecoration: 'none', animationDelay: `${i * 40}ms`, opacity: isProFeature && !isPro ? 0.7 : 1 }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                  style={{ background: bg }}>
                  <Icon className="h-4 w-4" style={{ color }} />
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.83rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {label}
                </span>
              </Link>
              {isProFeature && !isPro && <InlineLockBadge />}
            </div>
          ))}
        </div>
      </div>

      {/* ━━━ ACTIVITY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div className="animate-slide-up" style={{ animationDelay: '220ms' }}>
        <ActivityFeedWidget weddingId={weddingId} limit={5} />
      </div>

    </div>
  )
}
