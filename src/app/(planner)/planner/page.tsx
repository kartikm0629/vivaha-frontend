'use client'
import { useState } from 'react'
import Link from 'next/link'
import {
  Plus, CalendarDays, MapPin, Users, Wallet, CheckSquare,
  ArrowRight, TrendingUp,
  Search,
} from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState } from '@/components/ui/empty-state'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { SectionLabel } from '@/components/ui/section-label'
import { MagicCard } from '@/components/ui/magic-card'
import { FreeLimitBanner } from '@/features/planner/components/FreeLimitBanner'
import { usePlannerWeddings } from '@/features/planner/hooks/usePlannerWeddings'
import { daysUntil, formatCompactCurrency } from '@/lib/utils'
import type { PlannerWedding } from '@/features/planner/types/planner.types'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { useDisclosure } from '@/hooks/useDisclosure'
import NewWeddingModal from './_components/NewWeddingModal'

const STATUS_STYLE: Record<PlannerWedding['status'], { color: string; label: string }> = {
  upcoming:  { color: 'var(--info)',    label: 'Upcoming'  },
  active:    { color: 'var(--success)', label: 'Active'    },
  completed: { color: 'var(--text-muted)', label: 'Completed' },
}

export default function PlannerHomePage() {
  const { weddings, isLoading, isPro, canAddWedding, weddingsUsed, weddingLimit, refresh } = usePlannerWeddings()
  const newModal = useDisclosure()
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active')
  const [search, setSearch] = useState('')

  const activeWeddings   = weddings.filter(w => w.status === 'active')
  const upcomingWeddings = weddings.filter(w => w.status === 'upcoming')
  const totalGuests      = weddings.reduce((s, w) => s + w.guestCount, 0)
  const totalRevenue     = weddings.reduce((s, w) => s + w.budgetTotal, 0)

  const displayedWeddings = weddings.filter(w =>
    activeTab === 'completed' ? w.status === 'completed' : w.status !== 'completed'
  )

  const filteredWeddings = displayedWeddings.filter(w =>
    !search || w.name.toLowerCase().includes(search.toLowerCase()) ||
    (w.city ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (w.coupleNames ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto animate-slide-up">

      <PageHeader
        title="My Weddings"
        subtitle={isLoading ? 'Loading…' : `${weddings.length} wedding${weddings.length !== 1 ? 's' : ''} managed`}
        action={
          <ShimmerButton
            onClick={canAddWedding ? newModal.open : undefined}
            disabled={!canAddWedding}
            style={{ fontSize: 14, opacity: canAddWedding ? 1 : 0.5 }}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {canAddWedding ? 'New wedding' : `Limit reached (${weddingsUsed}/${weddingLimit})`}
          </ShimmerButton>
        }
        decoration={
          <svg viewBox="0 0 48 44" width="56" height="44" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--info)', marginTop: 4, opacity: 0.7 }}>
            <rect x="4" y="8" width="16" height="16" rx="3" />
            <rect x="28" y="8" width="16" height="16" rx="3" />
            <rect x="4" y="28" width="16" height="12" rx="3" />
            <rect x="28" y="28" width="16" height="12" rx="3" />
          </svg>
        }
      />

      {/* Free limit warning */}
      <FreeLimitBanner resource="weddings" used={weddingsUsed} limit={weddingLimit === Infinity ? 999 : weddingLimit} />

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, padding: 4, borderRadius: 12, background: 'var(--bg-muted)', width: 'fit-content' }}>
        {(['active', 'completed'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: '6px 20px', borderRadius: 8, fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
            fontWeight: 500, cursor: 'pointer', border: 'none', transition: 'all 150ms ease',
            background: activeTab === tab ? 'var(--bg-card)' : 'transparent',
            color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
            boxShadow: activeTab === tab ? 'var(--shadow-sm)' : 'none',
          }}>
            {tab === 'active'
              ? `Active (${weddings.filter(w => w.status !== 'completed').length})`
              : `Completed (${weddings.filter(w => w.status === 'completed').length})`}
          </button>
        ))}
      </div>

      {isPro && (
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search weddings by name or city…"
            style={{
              width: '100%', height: 40, paddingLeft: 36, paddingRight: 12, borderRadius: 10,
              border: '1px solid var(--border)', background: 'var(--bg-muted)',
              color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem',
              outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
      )}

      {/* Summary stat row — compact planner style */}
      {weddings.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 10, marginBottom: 20 }}>
          {[
            { label: 'Total', value: weddings.length, color: 'var(--info)' },
            { label: 'Active', value: activeWeddings.length, color: 'var(--success)' },
            { label: 'Guests', value: totalGuests.toLocaleString('en-IN'), color: 'var(--text-secondary)' },
            { label: 'Budget', value: formatCompactCurrency(totalRevenue), color: 'var(--warning)' },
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
      )}

      {/* Weddings grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-48" />)}
        </div>
      ) : filteredWeddings.length === 0 ? (
        <EmptyState
          icon={<DiyaIcon size={32} />}
          title={weddings.length === 0 ? 'No weddings yet' : 'No matching weddings'}
          description={weddings.length === 0 ? 'Add your first client wedding to get started.' : 'Try adjusting the filters or search.'}
          action={weddings.length === 0 ? { label: 'Add first wedding', onClick: newModal.open } : undefined}
        />
      ) : (
        <>
          <SectionLabel count={filteredWeddings.length}>
            {activeTab === 'completed' ? 'Completed weddings' : 'Active weddings'}
          </SectionLabel>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWeddings.map((w, i) => {
              const days = daysUntil(w.date)
              const s = STATUS_STYLE[w.status]
              const progress = w.tasksTotal > 0 ? Math.round((w.tasksCompleted / w.tasksTotal) * 100) : 0

              return (
                <MagicCard
                  key={w.id}
                  className="rounded-2xl border group animate-slide-up cursor-pointer"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', padding: '1.25rem', animationDelay: `${i * 55}ms`, borderLeft: `3px solid ${s.color}` }}
                  gradientColor={s.color}
                  gradientOpacity={0.05}
                >
                  <Link href={`/planner/${w.id}`} style={{ textDecoration: 'none', display: 'block' }}>
                    {/* Status + countdown */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `color-mix(in srgb, ${s.color} 12%, transparent)`, color: s.color, fontFamily: 'var(--font-sans)' }}>
                        {s.label}
                      </span>
                      {days !== null && days >= 0 && (
                        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: days <= 7 ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                          {days === 0 ? 'Today!' : `${days}d`}
                        </span>
                      )}
                    </div>

                    {/* Name */}
                    <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: 4 }}>
                      {w.name}
                    </p>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                      {w.coupleNames}
                    </p>

                    {/* Date + city */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3">
                      <div className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(w.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      {w.city && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{w.city}</span>
                        </div>
                      )}
                    </div>

                    {/* Mini stats */}
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{w.guestCount} guests</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Wallet className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{formatCompactCurrency(w.budgetTotal)}</span>
                      </div>
                    </div>

                    {/* Task progress bar */}
                    {w.tasksTotal > 0 && (
                      <div>
                        <div className="flex justify-between mb-1">
                          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Tasks</span>
                          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{w.tasksCompleted}/{w.tasksTotal}</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
                          <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: progress === 100 ? 'var(--success)' : s.color }} />
                        </div>
                      </div>
                    )}

                    {/* Open link */}
                    <div className="flex items-center justify-end mt-3 gap-1" style={{ color: 'var(--info)' }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 500 }}>Open workspace</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </MagicCard>
              )
            })}
          </div>
        </>
      )}

      <NewWeddingModal isOpen={newModal.isOpen} onClose={newModal.close} onSuccess={refresh} />
    </div>
  )
}
