'use client'
import { useEffect, useState } from 'react'
import { Plus, IndianRupee, Check, Clock, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { EmptyState } from '@/components/ui/empty-state'
import { PlannerPremiumGuard } from '@/features/planner/components/PlannerPremiumGuard'
import { useWeddingContext } from '@/context/WeddingContext'
import { useParams } from 'next/navigation'

type IncomeEntry = {
  id: string
  label: string
  amount: number
  status: 'received' | 'pending'
  date: string
}

const KEY = (weddingId: string) => `vivaha:income:${weddingId}`

function loadEntries(weddingId: string): IncomeEntry[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(KEY(weddingId)) ?? '[]') as IncomeEntry[] } catch { return [] }
}

function saveEntries(weddingId: string, entries: IncomeEntry[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEY(weddingId), JSON.stringify(entries))
}

function GhostIncome() {
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ padding: '14px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="skeleton h-3 w-16 rounded mb-2" />
            <div className="skeleton h-5 w-20 rounded" />
          </div>
        ))}
      </div>
      {[80,65,75].map((w,i) => <div key={i} className="skeleton h-12 rounded-xl mb-2" style={{ width: `${w}%` }} />)}
    </div>
  )
}

export default function IncomePage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  return (
    <PlannerPremiumGuard feature="vendor_system" ghostContent={<GhostIncome />}>
      <IncomeContent weddingId={weddingId} />
    </PlannerPremiumGuard>
  )
}

function IncomeContent({ weddingId }: { weddingId: string }) {
  const { wedding } = useWeddingContext()
  const [entries, setEntries] = useState<IncomeEntry[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [status, setStatus] = useState<'received' | 'pending'>('pending')

  useEffect(() => { setEntries(loadEntries(weddingId)) }, [weddingId])

  const save = (updated: IncomeEntry[]) => {
    setEntries(updated)
    saveEntries(weddingId, updated)
  }

  const addEntry = () => {
    if (!label.trim() || !amount) { toast.error('Fill in all fields'); return }
    const entry: IncomeEntry = {
      id: Date.now().toString(),
      label: label.trim(),
      amount: parseFloat(amount),
      status,
      date: new Date().toISOString(),
    }
    save([...entries, entry])
    setLabel('')
    setAmount('')
    setStatus('pending')
    setAddOpen(false)
    if ('vibrate' in navigator) navigator.vibrate(8)
    toast('Income entry added')
  }

  const toggleStatus = (id: string) => {
    save(entries.map(e => e.id === id ? { ...e, status: e.status === 'received' ? 'pending' : 'received' } : e))
  }

  const remove = (id: string) => {
    if ('vibrate' in navigator) navigator.vibrate([20, 10, 20])
    save(entries.filter(e => e.id !== id))
  }

  const totalReceived = entries.filter(e => e.status === 'received').reduce((s, e) => s + e.amount, 0)
  const totalPending  = entries.filter(e => e.status === 'pending').reduce((s, e) => s + e.amount, 0)
  const totalFee      = entries.reduce((s, e) => s + e.amount, 0)

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto animate-slide-up">
      <PageHeader
        title="My earnings"
        subtitle={wedding?.name ? `Income tracker for ${wedding.name}` : 'Track your planner fee and instalments'}
        action={<ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" />Add entry</ShimmerButton>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 24 }}>
        {[
          { label: 'Total fee', value: totalFee, color: 'var(--text-primary)' },
          { label: 'Received', value: totalReceived, color: 'var(--success)' },
          { label: 'Pending', value: totalPending, color: 'var(--warning)' },
        ].map(s => (
          <div key={s.label} style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 600, color: s.color }}>
              ₹{(s.value / 1000).toFixed(0)}K
            </p>
          </div>
        ))}
      </div>

      {addOpen && (
        <div style={{ padding: '16px', borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg-card)', marginBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              value={label}
              onChange={e => setLabel(e.target.value)}
              placeholder="Label — e.g. Advance, Final payment"
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-muted)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', outline: 'none' }}
            />
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Amount (₹)"
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-muted)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', outline: 'none' }}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              {(['received', 'pending'] as const).map(s => (
                <button key={s} onClick={() => setStatus(s)} style={{
                  flex: 1, padding: '7px', borderRadius: 8, cursor: 'pointer',
                  fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 500,
                  border: 'none', transition: 'all 150ms ease',
                  background: status === s ? (s === 'received' ? 'var(--success)' : 'var(--warning)') : 'var(--bg-hover)',
                  color: status === s ? '#fff' : 'var(--text-muted)',
                }}>
                  {s === 'received' ? 'Received' : 'Pending'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setAddOpen(false)} style={{ flex: 1, padding: '8px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', cursor: 'pointer' }}>Cancel</button>
              <button onClick={addEntry} style={{ flex: 2, padding: '8px', borderRadius: 8, background: 'var(--info)', color: '#fff', border: 'none', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Add</button>
            </div>
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <EmptyState icon={<IndianRupee className="h-8 w-8" />} title="No income entries yet" description="Track your fee, advance, and instalments separately from the wedding budget." action={{ label: 'Add first entry', onClick: () => setAddOpen(true) }} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entries.map(e => (
            <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
              <button onClick={() => toggleStatus(e.id)}
                style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: e.status === 'received' ? 'var(--success)' : 'color-mix(in srgb, var(--warning) 15%, transparent)',
                  color: e.status === 'received' ? '#fff' : 'var(--warning)',
                }}
                aria-label={e.status === 'received' ? 'Mark as pending' : 'Mark as received'}
              >
                {e.status === 'received' ? <Check style={{ width: 12, height: 12 }} strokeWidth={3} /> : <Clock style={{ width: 12, height: 12 }} />}
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{e.label}</p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ₹{e.amount.toLocaleString('en-IN')} · {e.status === 'received' ? 'Received' : 'Pending'}
                </p>
              </div>
              <button
                onClick={() => remove(e.id)}
                style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: 'transparent', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                aria-label="Delete income entry"
              >
                <Trash2 style={{ width: 13, height: 13 }} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

