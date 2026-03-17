'use client'
import { useState, useEffect } from 'react'
import { Plus, Wallet, AlertCircle, TrendingUp, Clock, IndianRupee } from 'lucide-react'
import { useBudget } from '@/hooks/useBudget'
import { PremiumGuard } from '@/core/premium/PremiumGuard'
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
import { getAllSplits, setExpenseSide, type FamilySide } from '@/lib/budget-split'
import { useParams } from 'next/navigation'
import { useBudgetBuffer } from '@/features/couple/budget/hooks/useBudgetBuffer'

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

function GhostSplit() {
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 10, marginBottom: 20 }}>
        {[0,1,2].map(i => (
          <div key={i} className="rounded-xl border p-4" style={{ borderColor: 'var(--border)' }}>
            <div className="skeleton h-3 w-16 rounded mb-2"/>
            <div className="skeleton h-5 w-20 rounded"/>
          </div>
        ))}
      </div>
      {[80,65,75].map((w,i) => <div key={i} className="skeleton h-12 rounded-xl mb-2" style={{ width: `${w}%` }}/>)}
    </div>
  )
}

const CATEGORY_BENCHMARKS: Record<string, { label: string; rangeMin: number; rangeMax: number }> = {
  photographer:  { label: 'Photography',   rangeMin: 150000,  rangeMax: 500000  },
  caterer:       { label: 'Catering',       rangeMin: 500000,  rangeMax: 2000000 },
  decorator:     { label: 'Decoration',     rangeMin: 200000,  rangeMax: 800000  },
  venue:         { label: 'Venue',          rangeMin: 300000,  rangeMax: 2000000 },
  outfits:       { label: 'Outfits',        rangeMin: 100000,  rangeMax: 500000  },
  mehendi:       { label: 'Mehendi artist', rangeMin: 15000,   rangeMax: 80000   },
}

function formatLakh(n: number): string {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  return `₹${(n / 1000).toFixed(0)}K`
}

export default function BudgetPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { categories, expenses, summary, isLoading, addExpense, updateExpense, removeExpense } = useBudget(weddingId)
  const buffer = useBudgetBuffer(weddingId, summary)
  const [addOpen, setAddOpen] = useState(false)
  const [editExpense, setEditExpense] = useState<import('@/types/budget.types').Expense | null>(null)
  const { register } = useModalContext()
  useEffect(() => register('expense', () => setAddOpen(true)), [register])

  const [activeTab, setActiveTab] = useState<'overview' | 'split'>('overview')
  const [splits, setSplits] = useState<Record<string, FamilySide>>({})

  useEffect(() => {
    if (expenses.length > 0) {
      setSplits(getAllSplits(weddingId, expenses.map(e => e.id)))
    }
  }, [expenses, weddingId])

  const updateSplit = (expenseId: string, side: FamilySide) => {
    setExpenseSide(weddingId, expenseId, side)
    setSplits(prev => ({ ...prev, [expenseId]: side }))
  }
  // Build categoryId → lowercased name map from the real BudgetCategory records
  // Build a map of categoryId → category name from summary
  const categoryNameById = new Map<string, string>(
    (summary?.categories ?? []).map(c => [c.id, c.name.toLowerCase()])
  )
  // Fuzzy match: does a category name contain a benchmark key (or vice versa)?
  const matchesBenchmark = (categoryName: string, benchmarkKey: string): boolean => {
    const name = categoryName.toLowerCase()
    const key  = benchmarkKey.toLowerCase()
    return name.includes(key) || key.includes(name)
  }
  // For each expense, get its category name and check which benchmarks it covers
  const coveredBenchmarks = new Set<string>()
  expenses.forEach(expense => {
    const catName = categoryNameById.get(expense.categoryId) ?? ''
    if (!catName) return
    Object.keys(CATEGORY_BENCHMARKS).forEach(key => {
      if (matchesBenchmark(catName, key)) {
        coveredBenchmarks.add(key)
      }
    })
  })
  const unplannedCategories = Object.entries(CATEGORY_BENCHMARKS).filter(
    ([key]) => !coveredBenchmarks.has(key)
  )
  const conservativeUnplanned = unplannedCategories.reduce((sum, [, v]) => sum + v.rangeMin, 0)
  const conservativeRemaining = summary
    ? Math.max(summary.totalBudget - summary.totalSpent - conservativeUnplanned, 0)
    : null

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

      {/* Fix 4: Tab switcher */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, padding: 4, borderRadius: 12, background: 'var(--bg-muted)', width: 'fit-content' }}>
        {(['overview', 'split'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '6px 16px', borderRadius: 8,
              fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 500,
              cursor: 'pointer', border: 'none', transition: 'all 150ms ease',
              background: activeTab === tab ? 'var(--bg-card)' : 'transparent',
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: activeTab === tab ? 'var(--shadow-sm)' : 'none',
            }}
          >
            {tab === 'overview' ? 'Overview' : 'Family split'}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
      <>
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
              {summary && (
                <div className="space-y-3">
                  <div className="rounded-2xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 10 }}>
                      Budget buffer
                      <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}> — default {buffer.DEFAULT_BUFFER_PCT}%</span>
                    </p>
                    <div className="flex items-center gap-8">
                      <div style={{ flex: 1 }}>
                        <input
                          type="range"
                          min={0}
                          max={50}
                          value={buffer.pct}
                          onChange={e => buffer.setPct(Number(e.target.value))}
                          onMouseUp={() => buffer.save(buffer.pct)}
                          onTouchEnd={() => buffer.save(buffer.pct)}
                          style={{ width: '100%' }}
                          aria-label="Budget buffer percentage"
                        />
                        <div className="flex justify-between mt-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <span>0%</span>
                          <span>50%</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1 }}>
                          {buffer.pct}%
                        </p>
                        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatCompactCurrency(buffer.computedAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <BudgetProgress summary={summary} />
                </div>
              )}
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
      {/* Unplanned categories warning */}
      {!isLoading && unplannedCategories.length > 0 && (
        <div className="rounded-2xl border p-4"
          style={{ borderColor: 'rgba(180,83,9,0.25)', background: 'rgba(180,83,9,0.05)', boxShadow: 'var(--shadow-sm)' }}>
          <div className="flex items-center gap-2 mb-3">
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--warning)' }}>
              Unplanned categories
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {unplannedCategories.map(([key, v]) => (
              <div key={key} className="flex items-center justify-between gap-3"
                style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{v.label}</span>
                <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                  typically {formatLakh(v.rangeMin)}–{formatLakh(v.rangeMax)}
                </span>
              </div>
            ))}
          </div>
          {summary && summary.totalBudget > 0 && conservativeRemaining !== null && (
            <div className="mt-3 pt-3" style={{ borderTop: '0.5px solid rgba(180,83,9,0.2)' }}>
              <div className="flex items-baseline justify-between">
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Conservative remaining (after unplanned)
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--warning)' }}>
                  {formatCompactCurrency(conservativeRemaining)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      </>
      )}

      {/* Fix 4: Family split tab */}
      {activeTab === 'split' && (
        <PremiumGuard feature="budget_split" ghostContent={<GhostSplit />}>
          <div className="animate-slide-up">
            {(() => {
              const brideTotal = expenses.filter(e => splits[e.id] === 'bride').reduce((s, e) => s + e.amount, 0)
              const groomTotal = expenses.filter(e => splits[e.id] === 'groom').reduce((s, e) => s + e.amount, 0)
              const jointTotal = expenses.filter(e => (splits[e.id] ?? 'joint') === 'joint').reduce((s, e) => s + e.amount, 0)
              const sides: { key: FamilySide; label: string; total: number; color: string }[] = [
                { key: 'bride', label: "Bride's family",  total: brideTotal, color: 'var(--info)'    },
                { key: 'groom', label: "Groom's family",  total: groomTotal, color: 'var(--success)' },
                { key: 'joint', label: 'Joint',           total: jointTotal, color: 'var(--warning)' },
              ]
              return (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 10, marginBottom: 24 }}>
                    {sides.map(s => (
                      <div key={s.key} style={{ padding: '14px 16px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: s.color, marginBottom: 4 }}>
                          {s.label}
                        </p>
                        <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {formatCompactCurrency(s.total)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {expenses.map(e => {
                      const side = splits[e.id] ?? 'joint'
                      return (
                        <div key={e.id} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '12px 14px', borderRadius: 12,
                          border: '1px solid var(--border)', background: 'var(--bg-card)', gap: 12,
                        }}>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {e.vendorName}
                            </p>
                            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {formatCompactCurrency(e.amount)}
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                            {(['bride', 'groom', 'joint'] as FamilySide[]).map(s => (
                              <button
                                key={s}
                                onClick={() => updateSplit(e.id, s)}
                                style={{
                                  fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20,
                                  cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 120ms ease',
                                  border: side === s ? 'none' : '1px solid var(--border)',
                                  background: side === s ? (s === 'bride' ? 'var(--info)' : s === 'groom' ? 'var(--success)' : 'var(--warning)') : 'transparent',
                                  color: side === s ? '#fff' : 'var(--text-muted)',
                                }}
                              >
                                {s === 'bride' ? 'Bride' : s === 'groom' ? 'Groom' : 'Joint'}
                              </button>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )
            })()}
          </div>
        </PremiumGuard>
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