'use client'
import { useState, useEffect } from 'react'
import { Plus, Wallet, AlertCircle, TrendingUp, Clock, IndianRupee } from 'lucide-react'
import { useBudget } from '@/hooks/useBudget'
import { useModalContext } from '@/context/ModalContext'
import { BudgetProgress } from '@/components/budget/BudgetProgress'
import { ExpenseTable } from '@/components/budget/ExpenseTable'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'
import { SectionLabel } from '@/components/ui/section-label'
import { ExpenseFormModal } from '@/components/budget/ExpenseFormModal'
import toast from 'react-hot-toast'
import { StatCard } from '@/components/ui/stat-card'
import { formatCurrency, formatCompactCurrency } from '@/lib/utils'
import { useParams } from 'next/navigation'

/* Category donut — memorable visual, shows budget breakdown by vendor type */
function SpendArc({ pct, color, bg }: { pct: number; color: string; bg: string }) {
  const r = 14, circ = 2 * Math.PI * r
  return (
    <svg width="36" height="36" viewBox="0 0 32 32" className="rotate-[-90deg]" aria-hidden="true">
      <circle cx="16" cy="16" r={r} fill="none" stroke={bg} strokeWidth="4" />
      <circle cx="16" cy="16" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${Math.min(pct,1) * circ} ${circ}`} strokeLinecap="round" />
    </svg>
  )
}

export default function BudgetPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { expenses, summary, isLoading, addExpense, updateExpense, removeExpense } = useBudget(weddingId)
  const [addOpen, setAddOpen] = useState(false)
  const [editExpense, setEditExpense] = useState<import('@/types/budget.types').Expense | null>(null)
  const { register } = useModalContext()
  useEffect(() => register('expense', () => setAddOpen(true)), [register])
  const categories = summary?.categories ?? []

  const overdue     = expenses.filter(e => e.status === 'overdue')
  const paidPct     = summary && summary.totalBudget > 0 ? summary.totalPaid / summary.totalBudget : 0
  const spentPct    = summary && summary.totalBudget > 0 ? summary.totalSpent / summary.totalBudget : 0
  const spentPctInt = Math.round(spentPct * 100)
  const onTrack     = spentPctInt <= 80

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto animate-slide-up">

      <PageHeader
        title="Budget"
        subtitle={summary
          ? `${formatCurrency(summary.totalSpent)} spent · ${formatCurrency(summary.totalBudget - summary.totalSpent)} remaining`
          : 'Track every vendor payment'}
        action={<ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" /> Add Expense</ShimmerButton>}
        decoration={
          summary && summary.totalBudget > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, paddingTop: 6 }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 600, color: 'var(--accent-primary)', lineHeight: 1, letterSpacing: '-0.03em' }}>
                {Math.round((summary.totalSpent / summary.totalBudget) * 100)}%
              </span>
              <div style={{ width: 60, height: 3, borderRadius: 99, background: 'var(--border)' }}>
                <div style={{ width: `${Math.min((summary.totalSpent / summary.totalBudget) * 100, 100)}%`, height: '100%', borderRadius: 99, background: 'var(--accent-primary)' }} />
              </div>
            </div>
          ) : null
        }
      />

      {isLoading ? (
        <div className="space-y-4">
          <div className="skeleton rounded-2xl h-20 w-full" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-24" />)}
          </div>
          <div className="grid lg:grid-cols-[360px_1fr] gap-4">
            <div className="skeleton rounded-2xl h-64" />
            <div className="skeleton rounded-2xl h-64" />
          </div>
        </div>
      ) : (
        <div className="space-y-5">

          {/* Overdue alert */}
          {overdue.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl px-4 py-3.5 border animate-slide-up"
              style={{ background: 'rgba(192,57,43,0.07)', borderColor: 'var(--danger)' }}>
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: 'var(--danger)' }} />
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)' }}>
                  {overdue.length} payment{overdue.length > 1 ? 's' : ''} overdue
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                  {overdue.map(e => e.vendorName).join(', ')} · Due {formatCurrency(overdue.reduce((s, e) => s + (e.amount - e.amountPaid), 0))}
                </p>
              </div>
            </div>
          )}

          {/* 4 stat cards using shared StatCard — semantic top-border accents */}
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                value={formatCompactCurrency(summary.totalBudget)}
                label="Total budget"
                accent="accent"
                size="hero"
                icon={<IndianRupee className="h-4 w-4" />}
                iconBg="var(--accent-muted)" iconColor="var(--accent-primary)"
              />
              <StatCard
                value={formatCompactCurrency(summary.totalSpent)}
                label="Committed"
                accent={spentPctInt > 90 ? 'danger' : 'warning'}
                icon={<TrendingUp className="h-4 w-4" />}
                iconBg={spentPctInt > 90 ? 'color-mix(in srgb, var(--danger) 12%, transparent)' : 'color-mix(in srgb, var(--warning) 12%, transparent)'}
                iconColor={spentPctInt > 90 ? 'var(--danger)' : 'var(--warning)'}
              />
              <StatCard
                value={formatCompactCurrency(summary.totalPaid)}
                label="Paid out"
                accent="success"
                icon={<TrendingUp className="h-4 w-4" />}
                iconBg="color-mix(in srgb, var(--success) 12%, transparent)" iconColor="var(--success)"
              />
              <StatCard
                value={formatCompactCurrency(Math.max(summary.totalSpent - summary.totalPaid, 0))}
                label="Outstanding"
                accent="muted"
                icon={<Clock className="h-4 w-4" />}
                iconBg="var(--bg-muted)" iconColor="var(--text-muted)"
              />
            </div>
          )}

          {/* On-track indicator with arc visual */}
          {summary && summary.totalBudget > 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3"
              style={{ boxShadow: 'var(--shadow-sm)' }}>
              <SpendArc
                pct={spentPct}
                color={onTrack ? 'var(--success)' : 'var(--warning)'}
                bg={onTrack ? 'color-mix(in srgb, var(--success) 12%, transparent)' : 'color-mix(in srgb, var(--warning) 12%, transparent)'}
              />
              <div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: onTrack ? 'var(--success)' : 'var(--warning)' }}>
                  {onTrack ? `On track — ${spentPctInt}% committed` : `Budget alert — ${spentPctInt}% committed`}
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {onTrack
                    ? `${formatCurrency(summary.totalBudget - summary.totalSpent)} still available`
                    : 'Review large upcoming payments before adding more'}
                </p>
              </div>
            </div>
          )}

          {/* Main content: progress chart + table */}
          {expenses.length === 0 ? (
            <EmptyState
              icon={<Wallet className="h-8 w-8" />}
              title="No expenses tracked yet"
              description="Add expenses to start tracking the budget."
              action={{ label: 'Add first expense', onClick: () => setAddOpen(true) }}
            />
          ) : (
            <div className="grid lg:grid-cols-[360px_1fr] gap-4 items-start">
              {summary && <BudgetProgress summary={summary} />}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <div className="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between">
                  <SectionLabel count={expenses.length}>All expenses</SectionLabel>
                </div>
                <div className="overflow-x-auto">
                  <ExpenseTable expenses={expenses} onEdit={setEditExpense} onDelete={async (id) => { if (!removeExpense) throw new Error('unavailable'); await toast.promise(removeExpense(id), { loading: 'Deleting…', success: 'Expense deleted', error: 'Could not delete' }) }} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      <button className="fab md:hidden" onClick={() => setAddOpen(true)} aria-label="Add expense"><Plus className="h-6 w-6" /></button>
      <ExpenseFormModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        categories={categories}
        onSubmit={async (data) => {
          if (!addExpense) throw new Error('addExpense not available')
          await toast.promise(addExpense(data), { loading: 'Adding…', success: 'Expense added', error: 'Could not add' })
          setAddOpen(false)
        }}
      />
    </div>
  )
}