'use client'
import { useState, useMemo } from 'react'
import { ArrowLeft, Check, Copy, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { PremiumGuard } from '@/core/premium/PremiumGuard'
import { useWeddingContext } from '@/context/WeddingContext'
import { useGuests } from '@/hooks/useGuests'
import { useTasks } from '@/hooks/useTasks'
import { useBudget } from '@/hooks/useBudget'
import { useEvents } from '@/hooks/useEvents'
import { formatCompactCurrency, daysUntil } from '@/lib/utils'
import { useVendors } from '@/features/vendors/hooks/useVendors'
import { VENDOR_CATEGORY_LABELS } from '@/features/vendors/types/vendor.types'
import { cn } from '@/lib/utils'
import { useParams } from 'next/navigation'

interface AgendaItem {
  id: string
  category: 'vendor_conflict' | 'overdue_task' | 'budget_flag' | 'upcoming_task'
  text: string
  owner?: string
  done: boolean
}

function GhostAgenda() {
  return (
    <div className="space-y-3 mt-4">
      {[80, 65, 90, 55, 70].map((w, i) => (
        <div key={i} className="flex items-start gap-3 p-4 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
          <div className="skeleton w-5 h-5 rounded-full flex-shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1.5">
            <div className={`skeleton h-3.5 rounded`} style={{ width: `${w}%` }} />
            <div className="skeleton h-2.5 rounded w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function PlanningSessionPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  return (
    <PremiumGuard feature="planning_session" ghostContent={<GhostAgenda />}>
      <PlanningSessionContent weddingId={weddingId} />
    </PremiumGuard>
  )
}

function PlanningSessionContent({ weddingId }: { weddingId: string }) {
  const { wedding } = useWeddingContext()
  const { guests } = useGuests(weddingId)
  const { tasks } = useTasks(weddingId)
  const { summary } = useBudget(weddingId)
  const { events } = useEvents(weddingId)
  const { vendors } = useVendors(weddingId)
  const [copied, setCopied] = useState(false)
  const base = `/dashboard/${weddingId}`

  const days = wedding ? daysUntil(wedding.date) : null

  const agenda = useMemo((): AgendaItem[] => {
    const items: AgendaItem[] = []
    const now = new Date()
    const in14Days = new Date(now.getTime() + 14 * 86400000)

    // Overdue tasks
    tasks
      .filter(t => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < now)
      .slice(0, 3)
      .forEach(t => items.push({
        id: `overdue-${t.id}`,
        category: 'overdue_task',
        text: `Overdue: "${t.title}"`,
        owner: t.assignedMemberName,
        done: false,
      }))

    // Budget flags
    if (summary && summary.totalBudget > 0) {
      const pct = (summary.totalSpent / summary.totalBudget) * 100
      if (pct > 90) {
        items.push({
          id: 'budget-over',
          category: 'budget_flag',
          text: `Budget at ${Math.round(pct)}% — review expenses before committing more`,
          done: false,
        })
      }
      if (summary.totalSpent > summary.totalPaid && (summary.totalSpent - summary.totalPaid) > 50000) {
        items.push({
          id: 'budget-pending',
          category: 'budget_flag',
          text: `${formatCompactCurrency(summary.totalSpent - summary.totalPaid)} in pending payments — confirm due dates`,
          done: false,
        })
      }
    }

    // Tasks due in next 14 days
    tasks
      .filter(t => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) >= now && new Date(t.dueDate) <= in14Days)
      .slice(0, 5)
      .forEach(t => {
        const dueIn = Math.ceil((new Date(t.dueDate!).getTime() - now.getTime()) / 86400000)
        items.push({
          id: `due-${t.id}`,
          category: 'upcoming_task',
          text: `"${t.title}" — due in ${dueIn} day${dueIn !== 1 ? 's' : ''}`,
          owner: t.assignedMemberName,
          done: false,
        })
      })

    // RSVPs still pending when wedding is close
    if (days !== null && days <= 60) {
      const pending = guests.filter(g => g.rsvpStatus === 'pending').length
      if (pending > 5) {
        items.push({
          id: 'rsvp-pending',
          category: 'upcoming_task',
          text: `${pending} guests haven't RSVPed yet — follow up`,
          done: false,
        })
      }
    }

    // Fix 9: Vendor conflicts — shortlisted/considering but not booked with <90 days to go
    if (days !== null && days <= 90) {
      const unbooked = vendors.filter(v =>
        v.status === 'shortlisted' || v.status === 'considering'
      )
      unbooked.slice(0, 3).forEach(v => {
        items.push({
          id: `vendor-${v.id}`,
          category: 'vendor_conflict',
          text: `${v.name} (${VENDOR_CATEGORY_LABELS[v.category] ?? v.category}) — still not booked`,
          done: false,
        })
      })
    }

    return items
  }, [tasks, summary, guests, days, vendors])

  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const toggle = (id: string) => setChecked(p => ({ ...p, [id]: !p[id] }))

  const categoryLabel: Record<AgendaItem['category'], string> = {
    vendor_conflict: '🤝 Vendor',
    overdue_task:    '⚠️ Overdue',
    budget_flag:     '💰 Budget',
    upcoming_task:   '📅 Coming up',
  }

  const shareText = [
    `Planning session — ${wedding?.name ?? 'Wedding'}`,
    days !== null && days > 0 ? `${days} days to go` : 'Wedding day!',
    '',
    ...agenda.map((item, i) => {
      const prefix = item.category === 'vendor_conflict' ? '🤝'
                   : item.category === 'overdue_task'    ? '⚠️'
                   : item.category === 'budget_flag'     ? '₹'
                   : '📅'
      return `${i + 1}. ${prefix} ${item.text}${item.owner ? ` (${item.owner})` : ''}`
    }),
    '',
    'Shared via Vivaha',
  ].join('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch { /* ignore */ }
  }

  const doneCount = Object.values(checked).filter(Boolean).length

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href={base}
          className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
          style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
          aria-label="Back to overview"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Planning session
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {agenda.length} item{agenda.length !== 1 ? 's' : ''} to review
            {doneCount > 0 && ` · ${doneCount} done`}
          </p>
        </div>
      </div>

      {agenda.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle className="h-10 w-10 mx-auto mb-3" style={{ color: 'var(--success)' }} />
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
            All clear!
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            No overdue tasks, budget issues, or urgent items.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {agenda.map(item => (
            <button
              key={item.id}
              onClick={() => toggle(item.id)}
              className="w-full flex items-start gap-3 p-4 rounded-xl border text-left transition-all hover:bg-[var(--bg-hover)]"
              style={{
                borderColor: 'var(--border)',
                background: checked[item.id] ? 'color-mix(in srgb, var(--success) 6%, transparent)' : 'var(--bg-card)',
                opacity: checked[item.id] ? 0.6 : 1,
              }}
            >
              <div
                className="flex items-center justify-center rounded-full border-2 flex-shrink-0 mt-0.5 transition-all"
                style={{
                  width: 20, height: 20,
                  borderColor: checked[item.id] ? 'var(--success)' : 'var(--border-strong)',
                  background: checked[item.id] ? 'var(--success)' : 'transparent',
                }}
              >
                {checked[item.id] && <Check className="h-2.5 w-2.5" style={{ color: '#fff' }} strokeWidth={3} />}
              </div>
              <div className="flex-1 min-w-0">
                <p style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.875rem',
                  color: 'var(--text-primary)',
                  lineHeight: 1.5,
                  textDecoration: checked[item.id] ? 'line-through' : 'none',
                }}>
                  {item.text}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {categoryLabel[item.category]}
                  </span>
                  {item.owner && (
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      · {item.owner}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {agenda.length > 0 && (
        <div className="mt-6 pt-5 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 transition-all hover:opacity-90 active:scale-95"
            style={{
              background: copied ? 'var(--success)' : 'var(--accent-muted)',
              color: copied ? '#ffffff' : 'var(--accent-primary)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              fontWeight: 600,
              border: `1px solid ${copied ? 'var(--success)' : 'rgba(200,88,26,0.25)'}`,
            }}
          >
            {copied
              ? <><Check className="h-4 w-4" /> Copied to clipboard</>
              : <><Copy className="h-4 w-4" /> Share as text (WhatsApp)</>
            }
          </button>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
            Pastes as a plain-text list — works in any chat
          </p>
        </div>
      )}
    </div>
  )
}
