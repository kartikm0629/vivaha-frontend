'use client'
import { useState, useEffect, useCallback } from 'react'
import { Plus, BedDouble, Users, Hotel } from 'lucide-react'
import { accommodationService } from '@/services/accommodation.service'
import { useModalContext } from '@/context/ModalContext'
import { useThemeContext } from '@/context/ThemeContext'
import { AccommodationTable } from '@/components/accommodation/AccommodationTable'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { AccommodationFormModal } from '@/components/accommodation/AccommodationFormModal'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { SectionLabel } from '@/components/ui/section-label'
import type { Accommodation, CreateAccommodationPayload } from '@/types/accommodation.types'
import { useParams } from 'next/navigation'

/* Occupancy bar — memorable visual showing room fill across hotels */
function OccupancyBar({ items }: { items: Accommodation[] }) {
  const { theme } = useThemeContext()
  const isDark = theme === 'dark'
  if (items.length === 0) return null
  const byHotel: Record<string, { guests: number; rooms: Set<string> }> = {}
  items.forEach(a => {
    const h = a.hotelName || 'Unassigned'
    if (!byHotel[h]) byHotel[h] = { guests: 0, rooms: new Set() }
    byHotel[h].guests++
    if (a.roomNumber) byHotel[h].rooms.add(a.roomNumber)
  })
  const hotels = Object.entries(byHotel).sort((a, b) => b[1].guests - a[1].guests)
  const total = items.length

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 mb-6" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="rounded-xl flex items-center justify-center" style={{ width: 40, height: 40, background: 'var(--accent-muted)' }}>
          <Hotel className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
        </div>
        <div>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {total} guests · {hotels.length} hotel{hotels.length > 1 ? 's' : ''}
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {Object.values(byHotel).reduce((s, h) => s + h.rooms.size, 0)} rooms assigned
          </p>
        </div>
      </div>
      {/* Segmented occupancy bar */}
      <div className="h-3 rounded-full overflow-hidden flex gap-0.5 mb-3" style={{ background: 'var(--bg-hover)' }}>
        {hotels.map(([name, data], i) => {
          const colors = ['var(--accent-primary)', isDark ? '#5a8c6a' : 'var(--success)', 'var(--info)', '#7c3aed', 'var(--warning)']
          return (
            <div key={name}
              className="h-full rounded-full first:rounded-l-full last:rounded-r-full transition-all"
              style={{ width: `${(data.guests / total) * 100}%`, background: colors[i % colors.length] }}
              title={`${name}: ${data.guests} guests`}
            />
          )
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {hotels.map(([name, data], i) => {
          const colors = ['var(--accent-primary)', isDark ? '#5a8c6a' : 'var(--success)', 'var(--info)', '#7c3aed', 'var(--warning)']
          return (
            <div key={name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: colors[i % colors.length] }} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--text-muted)' }}>
                {name} ({data.guests})
              </span>
            </div>
          )
        })}
      </div>

    </div>
  )
}

export default function AccommodationPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const [items, setItems] = useState<Accommodation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [hotelFilter, setHotelFilter] = useState('')
  const [editItem, setEditItem] = useState<Accommodation | null>(null)
  const { register } = useModalContext()
  useEffect(() => register('accommodation', () => setAddOpen(true)), [register])

  const hotels = [...new Set(items.map(i => i.hotelName).filter(Boolean))]
  const filtered = hotelFilter ? items.filter(i => i.hotelName === hotelFilter) : items

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await accommodationService.getAll(weddingId)
      setItems(data)
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { load() }, [load])

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto animate-slide-up">

      <PageHeader
        title="Accommodation"
        subtitle={isLoading ? 'Loading…' : `${items.length} guests assigned to rooms`}
        action={
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border px-3 transition-all hover:bg-[var(--bg-hover)]"
            style={{ minHeight: 36, fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 500, color: 'var(--accent-primary)', borderColor: 'rgba(200,88,26,0.3)' }}
          >
            <Plus className="h-3.5 w-3.5" />
            Assign Room
          </button>
        }
        decoration={
          <svg viewBox="0 0 52 36" width="64" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-primary)', marginTop: 8 }}>
            {/* Bed frame */}
            <rect x="4" y="16" width="44" height="14" rx="3" strokeWidth="2" />
            {/* Pillow left */}
            <rect x="8" y="10" width="14" height="8" rx="3" strokeWidth="1.5" />
            {/* Pillow right */}
            <rect x="28" y="10" width="14" height="8" rx="3" strokeWidth="1.5" />
            {/* Legs */}
            <line x1="8" y1="30" x2="8" y2="35" />
            <line x1="44" y1="30" x2="44" y2="35" />
          </svg>
        }
      />

      {isLoading ? (
        <>
          <div className="skeleton rounded-2xl h-28 w-full mb-6" />
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3.5 border-b border-[var(--border)] last:border-0">
                <div className="skeleton h-4 w-32 rounded" />
                <div className="skeleton h-4 w-24 rounded" />
                <div className="skeleton h-4 w-16 rounded" />
              </div>
            ))}
          </div>
        </>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BedDouble className="h-8 w-8" />}
          title="No rooms assigned yet"
          description="Add hotels and assign rooms to out-of-town guests."
          action={{ label: 'Assign first room', onClick: () => setAddOpen(true) }}
        />
      ) : (
        <>
          <OccupancyBar items={items} />
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <SectionLabel count={filtered.length}>
              {hotelFilter ? `${hotelFilter}` : 'All assignments'}
            </SectionLabel>
            {hotels.length > 1 && (
              <select
                value={hotelFilter}
                onChange={e => setHotelFilter(e.target.value)}
                className="ml-auto rounded-xl border text-sm px-3 h-11"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
                aria-label="Filter by hotel"
              >
                <option value="">All hotels</option>
                {hotels.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            )}
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="overflow-x-auto">
              <AccommodationTable items={filtered} isLoading={false} onEdit={setEditItem} onDelete={async (id) => { try { await accommodationService.delete(weddingId, id); setItems(prev => prev.filter(i => i.id !== id)); toast.success('Assignment removed') } catch { toast.error('Could not remove') } }} />
            </div>
          </div>
        </>
      )}

      {/* FAB — mobile only, at page level */}
      <button className="fab md:hidden" onClick={() => setAddOpen(true)} aria-label="Assign room">
        <Plus className="h-6 w-6" />
      </button>

      <AccommodationFormModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={async (data) => {
          try {
            const created = await accommodationService.create(weddingId, data)
            setItems(prev => [...prev, created])
            setAddOpen(false)
            toast.success('Room assigned')
          } catch {
            toast.error('Could not assign room')
          }
        }}
      />

      {editItem && (
        <AccommodationFormModal
          isOpen={!!editItem}
          onClose={() => setEditItem(null)}
          initialData={editItem}
          onSubmit={async (data) => {
            try {
              const updated = await accommodationService.update(weddingId, editItem.id, data)
              setItems(prev => prev.map(i => i.id === editItem.id ? updated : i))
              setEditItem(null)
              toast.success('Assignment updated')
            } catch { toast.error('Could not update') }
          }}
        />
      )}
    </div>
  )
}
