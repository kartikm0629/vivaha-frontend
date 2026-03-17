'use client'
import { useState } from 'react'
import { FileText, Download, RefreshCw, BarChart3, Users, CheckSquare, Wallet, CalendarClock, Copy } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState } from '@/components/ui/empty-state'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { SectionLabel } from '@/components/ui/section-label'
import { MagicCard } from '@/components/ui/magic-card'
import { PlannerPremiumGuard } from '@/features/planner/components/PlannerPremiumGuard'
import { usePlannerWeddings } from '@/features/planner/hooks/usePlannerWeddings'
import { plannerService } from '@/features/planner/services/planner.service'
import type { PlannerReport } from '@/features/planner/types/planner.types'
import { safeCopyText } from '@/modules/platform/clipboard'

const REPORT_TYPES: { type: PlannerReport['type']; label: string; desc: string; icon: React.ElementType; color: string }[] = [
  { type: 'wedding_summary', label: 'Wedding summary',  desc: 'Full overview of a wedding — guests, events, tasks, budget.',    icon: FileText,     color: 'var(--info)'           },
  { type: 'financial',       label: 'Financial report', desc: 'Budget breakdown, payments made, outstanding amounts.',          icon: Wallet,       color: 'var(--success)'        },
  { type: 'client_list',     label: 'Client list',      desc: 'All clients with contact info, wedding dates, and status.',       icon: Users,        color: 'var(--accent-primary)' },
  { type: 'task_report',     label: 'Task report',      desc: 'Task completion across all weddings — what\'s done and what\'s pending.', icon: CheckSquare, color: 'var(--warning)'       },
  { type: 'run_sheet' as PlannerReport['type'], label: 'Ceremony run sheet',
    desc: 'Minute-by-minute timeline for all ceremonies. Share with team on WhatsApp.',
    icon: CalendarClock, color: 'var(--accent-primary)' },
]

export default function PlannerReportsPage() {
  return (
    <PlannerPremiumGuard feature="reports" ghostContent={<GhostReports />}>
      <ReportsContent />
    </PlannerPremiumGuard>
  )
}

function GhostReports() {
  return (
    <div style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
      {[0,1,2,3].map(i => (
        <div key={i} style={{ padding: '16px', borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          <div className="skeleton h-8 w-8 rounded-xl mb-3" />
          <div className="skeleton h-4 w-28 rounded mb-2" />
          <div className="skeleton h-3 w-full rounded mb-1" />
          <div className="skeleton h-3 w-3/4 rounded" />
        </div>
      ))}
    </div>
  )
}

function ReportsContent() {
  const { weddings } = usePlannerWeddings()
  const [generated, setGenerated] = useState<PlannerReport[]>([])
  const [generating, setGenerating] = useState<string | null>(null)
  const [selectedWeddingId, setSelectedWeddingId] = useState<string>('')

  const handleGenerate = async (type: PlannerReport['type']) => {
    setGenerating(type)
    try {
      const report = await toast.promise(
        plannerService.generateReport(type, selectedWeddingId || undefined),
        { loading: 'Generating…', success: 'Report ready', error: 'Could not generate' }
      )
      setGenerated(prev => [report, ...prev])
    } finally { setGenerating(null) }
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto animate-slide-up">
      <PageHeader
        title="Reports"
        subtitle="Export your wedding data for clients and your own records"
        decoration={<BarChart3 className="h-12 w-12" style={{ color: 'var(--info)', opacity: 0.15 }} />}
      />

      {/* Wedding selector for per-wedding reports */}
      {weddings.length > 1 && (
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
            For wedding
            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> — required for Wedding summary and Financial report</span>
          </label>
          <select
            value={selectedWeddingId}
            onChange={e => setSelectedWeddingId(e.target.value)}
            className="rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--info)]/25 transition-colors"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', minHeight: 44, minWidth: 240 }}>
            <option value="">All weddings</option>
            {weddings.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
      )}

      {/* Report type cards */}
      <SectionLabel>Generate a report</SectionLabel>
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {REPORT_TYPES.map(r => {
          const Icon = r.icon
          return (
            <MagicCard
              key={r.type}
              className="rounded-2xl border"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', padding: '1.25rem', borderLeft: `3px solid ${r.color}` }}
              gradientColor={r.color} gradientOpacity={0.05}>
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center rounded-xl flex-shrink-0"
                  style={{ width: 40, height: 40, background: `color-mix(in srgb, ${r.color} 12%, transparent)`, color: r.color }}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                    {r.label}
                  </p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1rem' }}>
                    {r.desc}
                  </p>
                  <button
                    onClick={() => handleGenerate(r.type)}
                    disabled={generating === r.type}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '7px 16px', borderRadius: 20,
                      border: '1px solid var(--info)',
                      background: generating === r.type ? 'var(--info)' : 'transparent',
                      color: generating === r.type ? '#fff' : 'var(--info)',
                      fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 600,
                      cursor: generating === r.type ? 'not-allowed' : 'pointer',
                      transition: 'all 150ms ease',
                      opacity: generating === r.type ? 0.7 : 1,
                    }}
                    onMouseEnter={e => { if (generating !== r.type) (e.currentTarget as HTMLElement).style.background = 'color-mix(in srgb, var(--info) 10%, transparent)' }}
                    onMouseLeave={e => { if (generating !== r.type) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                  >
                    {generating === r.type
                      ? <><RefreshCw className="h-3 w-3 animate-spin" /> Generating…</>
                      : <><RefreshCw className="h-3 w-3" /> Generate</>
                    }
                  </button>
                </div>
              </div>
            </MagicCard>
          )
        })}
      </div>

      {/* Generated reports list */}
      {generated.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 10,
            display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
            Generated ({generated.length})
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {generated.map(r => (
              <div key={r.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)',
                background: 'var(--bg-card)',
              }}>
                <div>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500,
                    color: 'var(--text-primary)' }}>{r.name}</p>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {new Date(r.generatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {r.downloadUrl ? (
                  <a href={r.downloadUrl} download style={{ color: 'var(--info)', fontFamily: 'var(--font-sans)',
                    fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none',
                    display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Download className="h-3 w-3" /> Download
                  </a>
                ) : (
                  <button onClick={() => {
                    safeCopyText(`${r.name} — ${new Date(r.generatedAt).toLocaleDateString('en-IN')}`).then(res => {
                      if (res.ok) toast('Copied')
                      else toast.error('Copy not supported here — select and copy manually')
                    })
                  }} style={{ color: 'var(--text-muted)', background: 'none', border: 'none',
                    cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
                    display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Copy className="h-3 w-3" /> Copy details
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
