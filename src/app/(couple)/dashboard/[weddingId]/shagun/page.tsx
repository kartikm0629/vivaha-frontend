'use client'
import { useState, useEffect, useCallback } from 'react'
import { Plus, Gift, Heart } from 'lucide-react'
import { shagunService } from '@/services/shagun.service'
import { useModalContext } from '@/context/ModalContext'
import { useEvents } from '@/hooks/useEvents'
import { ShagunTable } from '@/components/shagun/ShagunTable'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { EmptyState } from '@/components/ui/empty-state'
import { ShagunFormModal } from '@/components/shagun/ShagunFormModal'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { SectionLabel } from '@/components/ui/section-label'
import type { Shagun, CreateShagunPayload } from '@/types/shagun.types'
import { useParams } from 'next/navigation'

/* Ceremony breakdown chips — memorable, India-specific */
function CeremonyChips({ items }: { items: Shagun[] }) {
  const byCeremony: Record<string, number> = {}
  items.forEach(s => {
    const key = s.ceremony || s.eventName || 'General'
    byCeremony[key] = (byCeremony[key] || 0) + (s.cashAmount || s.amount || 0)
  })
  const entries = Object.entries(byCeremony).sort((a, b) => b[1] - a[1])
  if (entries.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {entries.map(([ceremony, total]) => (
        <span key={ceremony}
          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border"
          style={{ background: 'var(--accent-muted)', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)' }}>
          <Heart className="h-2.5 w-2.5" />
          {ceremony} · ₹{(total / 100000).toFixed(1)}L
        </span>
      ))}

    </div>
  )
}

export default function ShagunPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const [items, setItems] = useState<Shagun[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState<Shagun | null>(null)
  const { register } = useModalContext()
  useEffect(() => register('shagun', () => setAddOpen(true)), [register])
  const { events } = useEvents(weddingId)

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await shagunService.getAll(weddingId)
      setItems(data)
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { load() }, [load])

  const totalCash = items.reduce((s, i) => s + (i.cashAmount || i.amount || 0), 0)
  const withReturn = items.filter(i => i.returnGiftGiven).length

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto animate-slide-up">

      <PageHeader
        title="Shagun"
        subtitle="Record every gift and blessing by ceremony"
        action={<ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" /> Add Entry</ShimmerButton>}
        decoration={
          <div className="flex items-center justify-center rounded-xl"
            style={{ width: 40, height: 40, background: 'var(--accent-muted)' }}>
            <Gift className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
          </div>
        }
      />

      {/* Summary banner — memorable, India-specific */}
      {!isLoading && items.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 pb-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-5" style={{ boxShadow: 'var(--shadow-sm)', paddingBottom: 20 }}>
          <div className="flex items-center justify-center rounded-2xl flex-shrink-0"
            style={{ width: 56, height: 56, background: 'var(--accent-muted)' }}>
            <Gift className="h-6 w-6" style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Total received
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', lineHeight: 1 }}>
              ₹{(totalCash / 100000).toFixed(2)}L
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {items.length} entries · {withReturn} return gifts given
            </p>
            <CeremonyChips items={items} />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3.5 border-b border-[var(--border)] last:border-0">
              <div className="skeleton h-4 w-28 rounded" />
              <div className="skeleton h-4 w-20 rounded" />
              <div className="skeleton h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Gift className="h-8 w-8" />}
          title="Gifts will appear here"
          description="As guests offer shagun during mehendi, sangeet, and the ceremony, record each gift and cash amount. Return gifts too."
          action={{ label: 'Record first gift', onClick: () => setAddOpen(true) }}
        />
      ) : (
        <div>
          <SectionLabel count={items.length}>All entries</SectionLabel>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <ShagunTable items={items} isLoading={false} onEdit={setEditItem} onDelete={async (id) => { try { await shagunService.delete(weddingId, id); setItems(prev => prev.filter(i => i.id !== id)); toast.success('Entry deleted') } catch { toast.error('Could not delete') } }} />
          </div>
        </div>
      )}

      {/* FAB — mobile only, at page level */}
      <button className="fab md:hidden" onClick={() => setAddOpen(true)} aria-label="Record shagun">
        <Plus className="h-6 w-6" />
      </button>

      <ShagunFormModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        events={events.map(e => ({ id: e.id, name: e.name }))}
        onSubmit={async (data) => {
          try {
            const created = await shagunService.create(weddingId, data)
            setItems(prev => [created, ...prev])
            setAddOpen(false)
            toast.success('Gift recorded')
          } catch {
            toast.error('Could not save')
          }
        }}
      />

      {editItem && (
        <ShagunFormModal
          isOpen={!!editItem}
          onClose={() => setEditItem(null)}
          initialData={editItem}
          events={events.map(e => ({ id: e.id, name: e.name }))}
          onSubmit={async (data) => {
            try {
              const updated = await shagunService.update(weddingId, editItem.id, data)
              setItems(prev => prev.map(i => i.id === editItem.id ? updated : i))
              setEditItem(null)
              toast.success('Entry updated')
            } catch { toast.error('Could not update') }
          }}
        />
      )}
    </div>
  )
}
