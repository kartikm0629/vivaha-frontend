'use client'
import { useState, useEffect } from 'react'
import { Plus, Search, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { Input } from '@/components/ui/input'
import { useGuests } from '@/hooks/useGuests'
import { GuestTable } from '@/components/guests/GuestTable'
import { GuestFormModal } from '@/components/guests/GuestFormModal'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useModalContext } from '@/context/ModalContext'
import { PageHeader } from '@/components/ui/page-header'
import { SectionLabel } from '@/components/ui/section-label'
import type { Guest, RsvpStatus } from '@/types/index'
import type { CreateGuestPayload, UpdateGuestPayload } from '@/types/guest.types'
import { useParams } from 'next/navigation'

/* Donut mini-arc — the one memorable element on this page */
function RsvpDonut({ confirmed, pending, declined, maybe, total }: {
  confirmed: number; pending: number; declined: number; maybe: number; total: number
}) {
  if (total === 0) return null
  const r = 28, circ = 2 * Math.PI * r
  const segments = [
    { pct: confirmed / total, color: 'var(--success)' },
    { pct: maybe / total,     color: 'var(--info)'    },
    { pct: pending / total,   color: 'var(--warning)' },
    { pct: declined / total,  color: 'var(--danger)'  },
  ]
  let offset = 0
  return (
    <svg width="72" height="72" viewBox="0 0 64 64" className="rotate-[-90deg]" aria-hidden="true">
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--bg-hover)" strokeWidth="8" />
      {segments.map((s, i) => {
        const dash = s.pct * circ
        const el = (
          <circle key={i} cx="32" cy="32" r={r} fill="none"
            stroke={s.color} strokeWidth="8"
            strokeDasharray={`${dash} ${circ}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
          />
        )
        offset += dash
        return el
      })}
    </svg>
  )
}

export default function GuestsPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { guests, isLoading, addGuest, updateGuest, removeGuest } = useGuests(weddingId)
  const addModal = useDisclosure()
  const { register } = useModalContext()
  useEffect(() => register('guest', addModal.open), [register, addModal.open])
  const [editGuest, setEditGuest] = useState<Guest | null>(null)
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('')

  const GROUP_LABEL: Record<string, string> = {
    bride_family: "Bride's family",
    groom_family: "Groom's family",
    friends: 'Friends',
    general: 'General',
  }

  const filtered = guests.filter(g => {
    const matchesSearch = !search || g.name.toLowerCase().includes(search.toLowerCase())
    const matchesGroup  = !groupFilter || g.group === groupFilter
    return matchesSearch && matchesGroup
  })

  const confirmed = guests.filter(g => g.rsvpStatus === 'confirmed').length

  const pending   = guests.filter(g => g.rsvpStatus === 'pending').length
  const declined  = guests.filter(g => g.rsvpStatus === 'declined').length
  const maybe     = guests.filter(g => g.rsvpStatus === 'maybe').length
  const total     = guests.length

  const handleAdd = async (data: CreateGuestPayload) => {
    await toast.promise(addGuest(data), { loading: 'Adding…', success: g => `${g.name} added`, error: 'Could not add guest' })
    addModal.close()
  }
  const handleEdit = async (data: UpdateGuestPayload) => {
    if (!editGuest) return
    await toast.promise(updateGuest(editGuest.id, data), { loading: 'Saving…', success: 'Guest updated', error: 'Could not save' })
    setEditGuest(null)
  }
  const handleDelete = async (id: string) => {
    const name = guests.find(g => g.id === id)?.name ?? 'Guest'
    await toast.promise(removeGuest(id), { loading: 'Removing…', success: `${name} removed`, error: 'Could not remove' })
  }
  const handleRsvp = async (id: string, rsvpStatus: RsvpStatus) => {
    await toast.promise(updateGuest(id, { rsvpStatus }), { loading: 'Updating…', success: 'RSVP updated', error: 'Could not update' })
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 animate-slide-up">

      <PageHeader
        title="Guests"
        subtitle={total > 0 ? `${total} guests · ${confirmed} confirmed` : 'No guests yet'}
        action={<ShimmerButton onClick={addModal.open} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" /> Add Guest</ShimmerButton>}
        decoration={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 6 }}>
            {[
              { color: '#16a34a', label: 'Confirmed' },
              { color: 'var(--warning)', label: 'Pending' },
              { color: 'var(--danger)', label: 'Declined' },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                <div style={{ width: 28, height: 2, borderRadius: 99, background: color, opacity: 0.5 }} />
              </div>
            ))}
          </div>
        }
      />

      {/* RSVP summary strip — donut + 4 stat chips */}
      {total > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 flex flex-col sm:flex-row items-center gap-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="relative flex-shrink-0">
            <RsvpDonut confirmed={confirmed} pending={pending} declined={declined} maybe={maybe} total={total} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{total}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>total</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 flex-1">
            {[
              { label: 'Confirmed', count: confirmed, color: 'var(--success)' },
              { label: 'Maybe',     count: maybe,     color: 'var(--info)'    },
              { label: 'Pending',   count: pending,   color: 'var(--warning)' },
              { label: 'Declined',  count: declined,  color: 'var(--danger)'  },
            ].map(s => (
              <span key={s.label} className="flex items-center gap-1.5"
                style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{s.count}</span>
                {' '}{s.label.toLowerCase()}
              </span>
            ))}
          </div>
        </div>
      )}

            {/* Search */}
      <Input
        placeholder="Search by name…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        leftAddon={<Search className="h-4 w-4" />}
        className="max-w-xs"
      />
      {/* Family group filter */}
      <div className="flex gap-6 flex-wrap items-center">
        <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }} role="group" aria-label="Filter by group">
          {['', 'bride_family', 'groom_family',
            ...([...new Set(guests.map(g => g.group).filter(Boolean))]
              .filter(g => g !== 'bride_family' && g !== 'groom_family'))
          ].map(group => (
            <button
              key={group || 'all'}
              onClick={() => setGroupFilter(group)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: groupFilter === group ? 'var(--info)' : 'transparent',
                color: groupFilter === group ? '#ffffff' : 'var(--text-muted)',
                border: `1px solid ${groupFilter === group ? 'var(--info)' : 'var(--border)'}`,
                fontFamily: 'var(--font-sans)',
                cursor: 'pointer',
              }}
              aria-pressed={groupFilter === group}
            >
              {group ? (GROUP_LABEL[group] ?? String(group)) : 'All guests'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <SectionLabel count={filtered.length}>
          {search || groupFilter ? 'Filtered guests' : 'All guests'}
        </SectionLabel>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <GuestTable
            guests={filtered}
            isLoading={isLoading}
            onEdit={g => setEditGuest(g)}
            onDelete={handleDelete}
            onRsvpChange={handleRsvp}
          />
        </div>
      </div>

      <GuestFormModal isOpen={addModal.isOpen} onClose={addModal.close} onSubmit={handleAdd} />
      {/* Mobile FAB */}
      <button className="fab md:hidden" onClick={addModal.open} aria-label="Add guest">
        <Plus className="h-6 w-6" />
      </button>

      {editGuest && <GuestFormModal isOpen={!!editGuest} onClose={() => setEditGuest(null)} initialData={editGuest} onSubmit={handleEdit} />}
    </div>
  )
}
