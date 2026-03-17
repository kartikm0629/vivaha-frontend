'use client'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Trash2, Edit2 } from 'lucide-react'
import { Table, type Column } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { Guest, RsvpStatus } from '@/types/index'

const RSVP_STYLES: Record<string, CSSProperties> = {
  confirmed: { color: 'var(--success)', background: 'rgba(45,122,79,0.10)',  border: '1px solid rgba(45,122,79,0.20)' },
  declined:  { color: 'var(--danger)',  background: 'rgba(192,57,43,0.10)', border: '1px solid rgba(192,57,43,0.20)' },
  pending:   { color: 'var(--warning)', background: 'rgba(180,83,9,0.10)',   border: '1px solid rgba(180,83,9,0.20)'  },
  maybe:     { color: 'var(--info)',    background: 'rgba(29,111,164,0.10)', border: '1px solid rgba(29,111,164,0.20)' },
}

const AVATAR_PALETTE = ['#c8581a', '#1a7f6a', '#6b3fa0', '#b07d1a', '#4a7c59']
function getAvatarColor(name: string): string {
  const sum = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return AVATAR_PALETTE[sum % AVATAR_PALETTE.length]
}

const GROUP_LABELS: Record<string, string> = {
  bride_family: 'Bride Family',
  groom_family: 'Groom Family',
  friends:      'Friends',
  general:      'General',
}

interface GuestTableProps {
  guests: Guest[]
  isLoading: boolean
  onEdit: (guest: Guest) => void
  onDelete: (id: string) => void
  onRsvpChange: (id: string, rsvp: RsvpStatus) => void
}

export function GuestTable({ guests, isLoading, onEdit, onDelete, onRsvpChange }: GuestTableProps) {
  const [deleteTarget, setDeleteTarget] = useState<Guest | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await onDelete(deleteTarget.id)
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  const columns: Column<Guest>[] = [
    {
      key: 'name',
      header: 'Name',
      cell: row => (
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold"
            style={{ background: getAvatarColor(row.name), color: '#ffffff' }}
            aria-hidden="true"
          >
            {row.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-[var(--text-primary)]">{row.name}</p>
            {row.phone && <p className="text-xs text-[var(--text-muted)] mt-0.5">{row.phone}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'group',
      header: 'Group',
      className: 'hidden sm:table-cell',
      headerClassName: 'hidden sm:table-cell',
      cell: row => (
        <span className="text-xs px-2 py-1 rounded-lg bg-[var(--bg-muted)] text-[var(--text-secondary)]">
          {GROUP_LABELS[row.group] ?? row.group}
        </span>
      ),
    },
    {
      key: 'rsvpStatus',
      header: 'RSVP',
      cell: row => (
        <select
          value={row.rsvpStatus}
          onChange={e => onRsvpChange(row.id, e.target.value as RsvpStatus)}
          className="text-xs rounded-lg px-2 py-1 font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 cursor-pointer"
          style={{ ...(RSVP_STYLES[row.rsvpStatus] ?? {}), fontFamily: 'var(--font-sans)' }}
          onClick={e => e.stopPropagation()}
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="declined">Declined</option>
          <option value="maybe">Maybe</option>
        </select>
      ),
    },
    {
      key: 'notes',
      header: 'Notes',
      className: 'hidden lg:table-cell',
      headerClassName: 'hidden lg:table-cell',
      cell: row => (
        <span className="text-sm text-[var(--text-muted)] truncate max-w-[160px] block">
          {row.notes || '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'w-24 sm:w-28',
      cell: row => (
        <div className="flex items-center gap-0.5">
          {/* WhatsApp quick-message — India-native, shown when phone exists */}
          {row.phone && (
            <a
              href={`https://wa.me/${row.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${row.name}! You're invited to our wedding `)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center rounded-xl transition-all hover:opacity-80"
              style={{ width: 40, height: 40, background: '#25D366', color: '#fff', flexShrink: 0, textDecoration: 'none' }}
              aria-label={`WhatsApp ${row.name}`}
              title="Send WhatsApp"
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.285 7.044L.789 23.487l4.541-1.462A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.805 9.805 0 01-5.032-1.388l-.361-.214-3.741 1.204 1.178-3.63-.235-.374A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182 17.42 2.182 21.818 6.58 21.818 12c0 5.42-4.398 9.818-9.818 9.818z"/></svg>
            </a>
          )}
          <Button variant="ghost" size="icon" onClick={() => onEdit(row)} aria-label="Edit guest">
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget(row)}
            style={{ color: 'var(--danger)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            aria-label="Delete guest"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Table
        data={guests}
        columns={columns}
        keyExtractor={g => String(g.id)}
        isLoading={isLoading}
        emptyMessage="No guests yet — add your first guest above."
      />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Remove guest?"
        description={`${deleteTarget?.name} will be removed from the guest list. This cannot be undone.`}
        confirmLabel="Remove"
        isDangerous
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
