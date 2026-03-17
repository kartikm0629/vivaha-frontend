'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { usePlannerWeddings } from '@/features/planner/hooks/usePlannerWeddings'
import { useCalendar, toCalendarEvents } from '@/features/calendar/hooks/useCalendar'
import { PlannerPremiumGuard } from '@/features/planner/components/PlannerPremiumGuard'
import { PageHeader } from '@/components/ui/page-header'
import { SectionLabel } from '@/components/ui/section-label'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowRight, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CalendarEvent } from '@/features/calendar/types/calendar.types'

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

// Each wedding gets a distinct colour for the cross-wedding calendar
const WEDDING_COLORS = [
  'var(--info)',
  'var(--success)',
  'var(--warning)',
  'var(--danger)',
  'var(--accent-primary)',
  'var(--text-muted)',
]

export default function PlannerCalendarPage() {
  return (
    <PlannerPremiumGuard feature="calendar">
      <CalendarContent />
    </PlannerPremiumGuard>
  )
}

function CalendarContent() {
  const { weddings, isLoading } = usePlannerWeddings()
  const [calView, setCalView] = useState<'grid' | 'agenda'>('grid')

  useEffect(() => {
    if (window.innerWidth < 768) setCalView('agenda')
  }, [])

  // Build calendar events from all weddings — wedding date itself as an event (normalise to YYYY-MM-DD)
  const allEvents: CalendarEvent[] = weddings.map((w, i) => ({
    id: w.id,
    title: w.name,
    date: w.date.split('T')[0],
    weddingId: w.id,
    weddingName: w.name,
    type: 'ceremony',
    color: WEDDING_COLORS[i % WEDDING_COLORS.length],
  }))

  // TODO: fetch per-wedding events and plot each ceremony type with its colour.
  // Requires Promise.all(weddings.map(w => eventService.getAll(w.id))) —
  // implement when backend rate limits allow batched requests.

  const { days, current, prevMonth, nextMonth, goToToday, upcomingEvents } = useCalendar(allEvents)

  const doubleBookings = useMemo(() => {
    const dateMap: Record<string, string[]> = {}
    weddings.forEach(w => {
      const d = w.date.split('T')[0]
      if (!dateMap[d]) dateMap[d] = []
      dateMap[d].push(w.name)
    })
    return Object.entries(dateMap).filter(([, names]) => names.length > 1)
  }, [weddings])

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto animate-slide-up">
      <PageHeader
        title="Planner Calendar"
        subtitle="All your wedding dates in one view"
        decoration={<Calendar className="h-12 w-12" style={{ color: 'var(--info)', opacity: 0.15 }} />}
      />

      {doubleBookings.length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '12px 16px', borderRadius: 12, marginBottom: 16,
          background: 'color-mix(in srgb, var(--danger) 6%, transparent)',
          border: '1px solid color-mix(in srgb, var(--danger) 30%, transparent)',
        }}>
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--danger)' }} />
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--danger)', marginBottom: 2 }}>
              Double-booking detected
            </p>
            {doubleBookings.map(([date, names]) => (
              <p key={date} style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} — {names.join(' & ')}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Mobile-first toggle */}
      <div className="md:hidden" style={{ display: 'flex', gap: 4, marginBottom: 16, padding: 4, borderRadius: 12, background: 'var(--bg-muted)', width: 'fit-content' }}>
        {(['agenda', 'grid'] as const).map(v => (
          <button key={v} onClick={() => setCalView(v)} style={{
            padding: '6px 16px', borderRadius: 8, fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
            fontWeight: 500, cursor: 'pointer', border: 'none', transition: 'all 150ms ease',
            background: calView === v ? 'var(--bg-card)' : 'transparent',
            color: calView === v ? 'var(--text-primary)' : 'var(--text-muted)',
            boxShadow: calView === v ? 'var(--shadow-sm)' : 'none',
          }}>
            {v === 'grid' ? 'Grid' : 'Agenda'}
          </button>
        ))}
      </div>

      {/* Wedding colour legend */}
      {weddings.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-5">
          {weddings.map((w, i) => (
            <div key={w.id} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: WEDDING_COLORS[i % WEDDING_COLORS.length] }} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{w.name}</span>
            </div>
          ))}
        </div>
      )}

      {calView === 'agenda' && (
        <div className="lg:hidden">
          <SectionLabel count={upcomingEvents.length}>Upcoming dates</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
            {upcomingEvents.length === 0 ? (
              <EmptyState icon={<Calendar className="h-7 w-7" />} title="No upcoming weddings" description="Add weddings to see your schedule." />
            ) : upcomingEvents.map(ev => {
              const daysAway = Math.ceil((new Date(ev.date).getTime() - Date.now()) / 86400000)
              return (
                <Link key={ev.id} href={`/planner/${ev.weddingId}`} style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                    borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg-card)',
                    borderLeft: `3px solid ${ev.color}`, boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ textAlign: 'center', minWidth: 44 }}>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, color: ev.color, lineHeight: 1 }}>
                        {new Date(ev.date).getDate()}
                      </p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                        {new Date(ev.date).toLocaleDateString('en-IN', { month: 'short' })}
                      </p>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ev.title}</p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {daysAway === 0 ? 'Today' : daysAway === 1 ? 'Tomorrow' : `in ${daysAway} days`}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_280px] gap-5">
        {/* Calendar grid */}
        <div className={cn("rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden", calView === 'agenda' && 'hidden lg:block')}
          style={{ boxShadow: 'var(--shadow-sm)' }}>
          {/* Month nav */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <button onClick={prevMonth}
                className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
                style={{ width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', minWidth: 160, textAlign: 'center' }}>
                {MONTH_NAMES[current.month]} {current.year}
              </h2>
              <button onClick={nextMonth}
                className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
                style={{ width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <Button variant="ghost" size="sm" onClick={goToToday}>Today</Button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-[var(--border)]">
            {DAY_NAMES.map(d => (
              <div key={d} className="py-2 text-center"
                style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {days.map(day => (
              <div key={day.date}
                className="min-h-[68px] p-1 border-b border-r border-[var(--border)] hover:bg-[var(--bg-hover)] transition-colors"
                style={{
                  background: day.isToday ? 'color-mix(in srgb, var(--info) 6%, transparent)' : 'transparent',
                  opacity: day.isCurrentMonth ? 1 : 0.3,
                }}>
                <p className={cn('text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full')}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    background: day.isToday ? 'var(--info)' : 'transparent',
                    color: day.isToday ? '#fff' : 'var(--text-secondary)',
                  }}>
                  {new Date(day.date).getDate()}
                </p>
                {day.events.slice(0, 2).map(ev => (
                  <div key={ev.id} className="rounded px-1 py-0.5 truncate mb-0.5"
                    style={{ background: `color-mix(in srgb, ${ev.color} 15%, transparent)`, borderLeft: `2px solid ${ev.color}` }}
                    title={ev.title}>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6rem', color: ev.color, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ev.title}
                    </p>
                  </div>
                ))}
                {day.events.length > 2 && (
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.55rem', color: 'var(--text-muted)', paddingLeft: 2 }}>
                    +{day.events.length - 2}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming sidebar */}
        <div className={cn("space-y-4", calView === 'agenda' && 'hidden lg:block')}>
          <SectionLabel count={upcomingEvents.length}>Upcoming dates</SectionLabel>
          {isLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}</div>
          ) : upcomingEvents.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-7 w-7" />}
              title="No upcoming weddings"
              description="Add weddings to see dates here."
            />
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map(ev => (
                <div key={ev.id} className="rounded-2xl border p-4"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', borderLeft: `3px solid ${ev.color}`, boxShadow: 'var(--shadow-sm)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                    {ev.title}
                  </p>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: ev.color, fontWeight: 600 }}>
                    {new Date(ev.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
