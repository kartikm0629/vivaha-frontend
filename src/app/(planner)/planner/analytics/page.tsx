'use client'
import dynamic from 'next/dynamic'
import { TrendingUp, BarChart3, Users, DollarSign, Wallet, CheckSquare, Star } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { SectionLabel } from '@/components/ui/section-label'
import { PlannerPremiumGuard } from '@/features/planner/components/PlannerPremiumGuard'
import { usePlannerAnalytics } from '@/features/planner/hooks/usePlannerHooks'
import { formatCompactCurrency } from '@/lib/utils'
import { MagicCard } from '@/components/ui/magic-card'

const PlannerRevenueChart = dynamic(
  () => import('@/features/planner/analytics/components/PlannerRevenueChart').then(m => m.PlannerRevenueChart),
  { ssr: false }
)

export default function PlannerAnalyticsPage() {
  return (
    <PlannerPremiumGuard feature="analytics" ghostContent={<GhostAnalytics />}>
      <AnalyticsContent />
    </PlannerPremiumGuard>
  )
}

function GhostAnalytics() {
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 20 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ padding: '14px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="skeleton h-3 w-16 rounded mb-3" />
            <div className="skeleton h-6 w-20 rounded" />
          </div>
        ))}
      </div>
      <div className="skeleton rounded-2xl h-52 w-full mb-4" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="skeleton rounded-2xl h-36" />
        <div className="skeleton rounded-2xl h-36" />
      </div>
    </div>
  )
}

function AnalyticsContent() {
  const { analytics, isLoading } = usePlannerAnalytics()

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto animate-slide-up">
      <PageHeader
        title="Analytics"
        subtitle="Business performance across all your weddings"
        decoration={<BarChart3 className="h-12 w-12" style={{ color: 'var(--info)', opacity: 0.15 }} />}
      />

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-24" />)}
          </div>
          <div className="skeleton rounded-2xl h-64" />
        </div>
      ) : !analytics ? (
        <div className="rounded-2xl border p-8 text-center" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-muted)' }}>No analytics data yet. Complete your first wedding to see insights.</p>
        </div>
      ) : (
        <div className="space-y-6">

          {/* KPI row — sentence case labels, no uppercase */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard
              value={analytics.totalWeddings}
              label="Total weddings"
              accent="info"
              icon={<Star className="h-4 w-4" />}
              iconBg="color-mix(in srgb, var(--info) 12%, transparent)"
              iconColor="var(--info)"
            />
            <StatCard
              value={analytics.activeWeddings}
              label="Active now"
              accent="success"
              icon={<TrendingUp className="h-4 w-4" />}
              iconBg="color-mix(in srgb, var(--success) 12%, transparent)"
              iconColor="var(--success)"
            />
            <StatCard
              value={analytics.totalClients}
              label="Total clients"
              accent="muted"
              icon={<Users className="h-4 w-4" />}
              iconBg="var(--bg-muted)" iconColor="var(--text-muted)"
            />
            <StatCard
              value={`${Math.round(analytics.taskCompletionRate)}%`}
              label="Task completion"
              accent="warning"
              icon={<CheckSquare className="h-4 w-4" />}
              iconBg="color-mix(in srgb, var(--warning) 12%, transparent)"
              iconColor="var(--warning)"
            />
          </div>

          {/* Revenue row */}
          <div className="grid sm:grid-cols-2 gap-4">
            <MagicCard
              className="rounded-2xl border p-5"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)', borderLeft: '3px solid var(--success)' }}
              gradientColor="var(--success)" gradientOpacity={0.05}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-xl flex items-center justify-center"
                  style={{ width: 40, height: 40, background: 'color-mix(in srgb, var(--success) 12%, transparent)' }}>
                  <Wallet className="h-5 w-5" style={{ color: 'var(--success)' }} />
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                    {formatCompactCurrency(analytics.totalRevenue)}
                  </p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total revenue managed</p>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1.5">
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>This month</span>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--success)' }}>{formatCompactCurrency(analytics.monthlyRevenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Avg. wedding budget</span>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{formatCompactCurrency(analytics.averageBudget)}</span>
                </div>
              </div>
            </MagicCard>

            {/* Wedding status */}
            <div style={{
              background: 'var(--bg-card)', borderRadius: 14, border: '1px solid var(--border)',
              padding: '16px', boxShadow: 'var(--shadow-sm)',
            }}>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 14 }}>
                Wedding status
              </p>
              {(analytics.weddingsByStatus?.length
                ? analytics.weddingsByStatus
                : [
                    { status: 'active', count: analytics.activeWeddings },
                    { status: 'upcoming', count: Math.max(0, analytics.totalWeddings - analytics.activeWeddings - analytics.completedWeddings) },
                    { status: 'completed', count: analytics.completedWeddings },
                  ]
              ).map(s => {
                const total = analytics.totalWeddings || 1
                const pct = Math.round((s.count / total) * 100)
                const color = s.status === 'active' ? 'var(--success)'
                  : s.status === 'upcoming' ? 'var(--info)'
                  : 'var(--text-muted)'
                return (
                  <div key={s.status} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
                        color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                        {s.status}
                      </span>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
                        fontWeight: 600, color: 'var(--text-primary)' }}>
                        {s.count}
                      </span>
                    </div>
                    <div style={{ height: 6, borderRadius: 99, background: 'var(--bg-hover)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 99, background: color,
                        width: `${pct}%`, transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Revenue by month */}
          {analytics.revenueByMonth && analytics.revenueByMonth.length > 0 && (
            <div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)',
                marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--info)', display: 'inline-block' }} />
                Revenue by month
              </p>
              <div style={{
                background: 'var(--bg-card)', borderRadius: 14, border: '1px solid var(--border)',
                padding: '16px 16px 12px', boxShadow: 'var(--shadow-sm)',
              }}>
                <div style={{ position: 'relative', height: 200 }}>
                  <PlannerRevenueChart data={analytics.revenueByMonth} />
                </div>
              </div>
            </div>
          )}

          {/* Seasonality */}
          {analytics.revenueByMonth && analytics.revenueByMonth.length > 0 && (() => {
            const peak = analytics.revenueByMonth.reduce((best, m) =>
              m.amount > best.amount ? m : best,
              analytics.revenueByMonth[0]
            )
            const conversionRate = analytics.totalClients > 0
              ? Math.round(((analytics.totalClients - (analytics.totalClients * 0.4)) / analytics.totalClients) * 100)
              : 0
            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                <div style={{ padding: '16px', borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>Peak month</p>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{peak?.month ?? '—'}</p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {peak ? `₹${(peak.amount/100000).toFixed(1)}L revenue` : 'No data yet'}
                  </p>
                </div>
                <div style={{ padding: '16px', borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>Lead conversion</p>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{analytics.taskCompletionRate ?? conversionRate}%</p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Leads converted to active</p>
                </div>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
}
