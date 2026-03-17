'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { Calendar, Plus, MapPin, Clock, Edit2, Trash2, ClipboardList, StickyNote } from 'lucide-react'
import { useEvents } from '@/hooks/useEvents'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useModalContext } from '@/context/ModalContext'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { EmptyState } from '@/components/ui/empty-state'
import { EventFormModal } from '@/components/events/EventFormModal'
import { PageHeader } from '@/components/ui/page-header'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EVENT_TYPE_LABELS } from '@/lib/constants'
import type { WeddingEvent } from '@/types/event.types'
import type { CreateEventPayload } from '@/types/event.types'
import { useParams } from 'next/navigation'
import { useIsPro } from '@/hooks/useIsPro'
import { useWeddingContext } from '@/context/WeddingContext'
import { getMuhuratNote, setMuhuratNote } from '@/lib/event-notes'

const EVENT_COLORS: Record<string, { dot: string; bg: string; border: string }> = {
  mehendi:   { dot: 'var(--success)',        bg: 'color-mix(in srgb, var(--success) 7%, transparent)',        border: 'var(--success)' },
  haldi:     { dot: 'var(--warning)',        bg: 'color-mix(in srgb, var(--warning) 8%, transparent)',        border: 'var(--warning)' },
  sangeet:   { dot: 'var(--info)',           bg: 'color-mix(in srgb, var(--info) 8%, transparent)',           border: 'var(--info)' },
  ceremony:  { dot: 'var(--accent-primary)', bg: 'color-mix(in srgb, var(--accent-primary) 7%, transparent)', border: 'var(--accent-primary)' },
  reception: { dot: 'var(--text-secondary)', bg: 'color-mix(in srgb, var(--text-secondary) 6%, transparent)', border: 'var(--text-secondary)' },
  custom:    { dot: 'var(--text-muted)',     bg: 'color-mix(in srgb, var(--text-muted) 7%, transparent)',     border: 'var(--text-muted)' },
}

/* Timeline-style event card — the memorable element on this page */
const EventTimelineCard = React.memo(function EventTimelineCard({
  event,
  delay = 0,
  onEdit,
  onDelete,
  muhuratNote,
  isEditingNote,
  onStartEditNote,
  onSaveNote,
}: {
  event: WeddingEvent
  delay?: number
  onEdit: (event: WeddingEvent) => void
  onDelete: (event: WeddingEvent) => void
  muhuratNote: string
  isEditingNote: boolean
  onStartEditNote: (eventId: string) => void
  onSaveNote: (eventId: string, note: string) => void
}) {
  const colors = EVENT_COLORS[event.type] ?? EVENT_COLORS.custom
  const isPast = new Date(event.date) < new Date()

  return (
    <div
      className="flex gap-4 group animate-slide-up"
      style={{ animationDelay: `${delay}ms`, opacity: isPast ? 0.65 : 1 }}
    >
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center flex-shrink-0 pt-1.5">
        <div
          className="w-3 h-3 rounded-full border-2 bg-[var(--bg-card)] transition-transform group-hover:scale-125"
          style={{ borderColor: colors.dot }}
        />
        <div className="w-px flex-1 mt-1.5 min-h-[2.5rem]" style={{ background: 'var(--border)' }} />
      </div>

      {/* Card body */}
      <div
        className="flex-1 rounded-2xl border p-4 mb-4 transition-all group-hover:shadow-md group-hover:-translate-y-0.5"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', borderLeftWidth: '3px', borderLeftColor: colors.border }}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              {event.name}
            </h3>
            <span
              className="inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1"
              style={{ background: colors.bg, color: colors.dot, border: `1px solid color-mix(in srgb, ${colors.dot} 30%, transparent)`, fontFamily: 'var(--font-sans)' }}
            >
              {EVENT_TYPE_LABELS[event.type] ?? event.type}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <div className="text-right mr-1">
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: colors.dot }}>
                {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', color: 'var(--text-muted)' }}>
                {new Date(event.date).getFullYear()}
              </p>
            </div>
            {/* Edit / Delete — visible on hover */}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit(event)}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Edit event"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(event)}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: 'var(--danger)' }}
                aria-label="Delete event"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
          {event.time && (
            <div className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <Clock className="h-3 w-3" />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px' }}>{event.time}</span>
            </div>
          )}
          {event.venue && (
            <div className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <MapPin className="h-3 w-3" />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px' }} className="truncate max-w-[200px]">{event.venue}</span>
            </div>
          )}
        </div>

        {isPast && (
          <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
            Completed ·{' '}
            {Math.abs(Math.floor((Date.now() - new Date(event.date).getTime()) / 86400000))} days ago
          </p>
        )}

        <div style={{ borderTop: '1px solid var(--border)', marginTop: 10, paddingTop: 10 }}>
          {isEditingNote ? (
            <input
              autoFocus
              defaultValue={muhuratNote}
              onBlur={e => onSaveNote(event.id, e.target.value)}
              placeholder="Muhurat time, pandit name, ritual notes…"
              style={{ width: '100%', fontSize: 12, padding: '6px 10px', borderRadius: 8,
                border: '1px solid var(--border)', background: 'var(--bg-muted)',
                color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', outline: 'none' }}
            />
          ) : (
            <button
              onClick={() => onStartEditNote(event.id)}
              style={{ fontSize: 12, color: muhuratNote ? 'var(--text-secondary)' : 'var(--text-muted)',
                background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                textAlign: 'left', padding: 0, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <StickyNote style={{ width: 12, height: 12 }} />
              {muhuratNote || 'Add muhurat / ritual notes'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
})

export default function EventsPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { events, isLoading, addEvent, updateEvent, removeEvent } = useEvents(weddingId)
  const { wedding } = useWeddingContext()
  const isPro = useIsPro()
  const modal = useDisclosure()
  const { register } = useModalContext()
  useEffect(() => register('event', modal.open), [register, modal.open])
  const [editEvent, setEditEvent] = useState<WeddingEvent | null>(null)
  const [deleteEvent, setDeleteEvent] = useState<WeddingEvent | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [muhuratNotes, setMuhuratNotes] = useState<Record<string, string>>({})
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)

  const handleAdd = useCallback(async (data: CreateEventPayload) => {
    await toast.promise(addEvent(data), { loading: 'Adding…', success: e => `${e.name} added`, error: 'Could not add event' })
    modal.close()
  }, [addEvent, modal])
  const handleEdit = async (data: CreateEventPayload) => {
    if (!editEvent) return
    await toast.promise(updateEvent(editEvent.id, data), { loading: 'Saving…', success: 'Event updated', error: 'Could not save' })
    setEditEvent(null)
  }
  const handleDelete = async () => {
    if (!deleteEvent) return
    setIsDeleting(true)
    try {
      await toast.promise(removeEvent(deleteEvent.id), { loading: 'Deleting…', success: 'Event deleted', error: 'Could not delete' })
      setDeleteEvent(null)
    } finally {
      setIsDeleting(false)
    }
  }

  const sorted = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const upcoming = sorted.filter(e => new Date(e.date) >= new Date())
  const past = sorted.filter(e => new Date(e.date) < new Date())

  useEffect(() => {
    const map: Record<string, string> = {}
    events.forEach(e => { map[e.id] = getMuhuratNote(weddingId, e.id) })
    setMuhuratNotes(map)
  }, [events, weddingId])

  const saveNote = (eventId: string, note: string) => {
    const val = note.trim()
    setMuhuratNote(weddingId, eventId, val)
    setMuhuratNotes(prev => ({ ...prev, [eventId]: val }))
    setEditingNoteId(null)
  }

  const generateRunSheet = () => {
    if (events.length === 0) { toast.error('No events to generate from'); return }
    const s = [...events].sort((a, b) => +new Date(a.date) - +new Date(b.date))
    const title = wedding?.name ?? 'Wedding'
    const couple = (wedding as { coupleNames?: string } | null)?.coupleNames

    const text = [
      `RUN SHEET — ${title}`,
      couple ? `${couple}` : '',
      '',
      ...s.map(ev => [
        `${ev.name.toUpperCase()} — ${new Date(ev.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`,
        `Time: ${ev.time || 'TBD'}`,
        `Venue: ${ev.venue || 'TBD'}`,
        (muhuratNotes[ev.id] ? `Muhurat: ${muhuratNotes[ev.id]}` : ''),
        ev.description ? `Notes: ${ev.description}` : '',
        '',
      ].filter(Boolean).join('\n')),
      'Generated via Vivaha · vivaha.app',
    ].join('\n')

    navigator.clipboard.writeText(text)
    if ('vibrate' in navigator) navigator.vibrate(10)
    toast('Run sheet copied — paste into WhatsApp', { duration: 3000 })
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto animate-slide-up">

      <PageHeader
        title="Events"
        subtitle={events.length > 0 ? `${upcoming.length} upcoming · ${past.length} completed` : 'Plan your ceremonies'}
        action={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {isPro ? (
              <button
                onClick={generateRunSheet}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  fontSize: 13, fontWeight: 600, padding: '8px 14px', borderRadius: 10,
                  border: '1px solid var(--border)', background: 'var(--bg-muted)',
                  color: 'var(--text-secondary)', cursor: 'pointer',
                  fontFamily: 'var(--font-sans)', transition: 'background 150ms ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-muted)')}
              >
                <ClipboardList style={{ width: 14, height: 14 }} />
                Run sheet
              </button>
            ) : null}
            <ShimmerButton onClick={modal.open} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" /> Add Event</ShimmerButton>
          </div>
        }
        decoration={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
            {(['var(--success)','var(--warning)','var(--info)','var(--accent-primary)','var(--text-secondary)'].map((c, i) => (
              <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
                <div style={{ width: 40 + i * 8, height: 2, borderRadius: 99, background: c, opacity: 0.4 }} />
              </div>
            )))}
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center pt-1.5 flex-shrink-0">
                <div className="skeleton w-3 h-3 rounded-full" />
                <div className="skeleton w-px flex-1 mt-1.5 min-h-10" style={{ width: 1 }} />
              </div>
              <div className="flex-1 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 mb-4">
                <div className="skeleton h-5 w-32 rounded mb-2" />
                <div className="skeleton h-3 w-20 rounded mb-3" />
                <div className="skeleton h-3 w-40 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-8 w-8" />}
          title="No events planned yet"
          description="Add your ceremonies — mehendi, haldi, sangeet, the wedding day, and reception. Each gets its own timeline entry."
          action={{ label: 'Add first event', onClick: modal.open }}
        />
      ) : (
        <div>
          {upcoming.length > 0 && (
            <div className="mb-2">
              <p className="text-xs font-medium mb-3 uppercase tracking-wider" style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)' }}>
                Upcoming
              </p>
              {upcoming.map((event, i) => (
                <EventTimelineCard
                  key={event.id}
                  event={event}
                  delay={i * 60}
                  onEdit={setEditEvent}
                  onDelete={setDeleteEvent}
                  muhuratNote={muhuratNotes[event.id] ?? ''}
                  isEditingNote={editingNoteId === event.id}
                  onStartEditNote={setEditingNoteId}
                  onSaveNote={saveNote}
                />
              ))}
            </div>
          )}
          {past.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-3 uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                Completed
              </p>
              {past.map((event, i) => (
                <EventTimelineCard
                  key={event.id}
                  event={event}
                  delay={i * 40}
                  onEdit={setEditEvent}
                  onDelete={setDeleteEvent}
                  muhuratNote={muhuratNotes[event.id] ?? ''}
                  isEditingNote={editingNoteId === event.id}
                  onStartEditNote={setEditingNoteId}
                  onSaveNote={saveNote}
                />
              ))}
            </div>
          )}
          {/* Timeline end dot */}
          <div className="flex gap-4 ml-0">
            <div className="flex flex-col items-center flex-shrink-0 pt-1">
              <div className="w-3 h-3 rounded-full" style={{ background: 'var(--border)' }} />
            </div>
          </div>
        </div>
      )}

      {/* FAB — mobile only, at page level (renders once) */}
      <button className="fab md:hidden" onClick={modal.open} aria-label="Add event">
        <Plus className="h-6 w-6" />
      </button>

      {/* Add modal */}
      <EventFormModal isOpen={modal.isOpen} onClose={modal.close} onSubmit={handleAdd} />

      {/* Edit modal */}
      {editEvent && (
        <EventFormModal
          isOpen={!!editEvent}
          onClose={() => setEditEvent(null)}
          initialData={editEvent}
          onSubmit={handleEdit}
        />
      )}

      {/* Delete confirm dialog */}
      <ConfirmDialog
        isOpen={!!deleteEvent}
        title={`Delete "${deleteEvent?.name}"?`}
        description="This cannot be undone. All event details will be permanently removed."
        confirmLabel="Delete event"
        isDangerous
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteEvent(null)}
      />
    </div>
  )
}
