'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { Plus, Mail, Phone, Edit2, Trash2, Calendar, Users, ArrowRight, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { Button } from '@/components/ui/button'
import { SectionLabel } from '@/components/ui/section-label'
import { MagicCard } from '@/components/ui/magic-card'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { PlannerPremiumGuard } from '@/features/planner/components/PlannerPremiumGuard'
import { usePlannerClients } from '@/features/planner/hooks/usePlannerHooks'
import type { PlannerClient } from '@/features/planner/types/planner.types'
import { formatDate } from '@/lib/utils'

const STATUS_META: Record<PlannerClient['status'], { label: string; color: string }> = {
  lead:      { label: 'Lead',      color: 'var(--info)'    },
  active:    { label: 'Active',    color: 'var(--success)' },
  completed: { label: 'Completed', color: 'var(--text-muted)' },
}

const STATUS_OPTIONS = [
  { value: 'lead',      label: 'Lead'      },
  { value: 'active',    label: 'Active'    },
  { value: 'completed', label: 'Completed' },
]

const empty: Omit<PlannerClient, 'id' | 'createdAt'> = {
  name: '', email: '', phone: '', status: 'lead', notes: '', budget: 0, source: '',
}

function ClientFormModal({ isOpen, onClose, onSubmit, initialData }: {
  isOpen: boolean; onClose: () => void
  onSubmit: (data: Omit<PlannerClient, 'id' | 'createdAt'>) => Promise<void>
  initialData?: PlannerClient
}) {
  const [form, setForm] = useState(initialData
    ? { name: initialData.name, email: initialData.email, phone: initialData.phone ?? '', status: initialData.status, notes: initialData.notes ?? '', budget: initialData.budget ?? 0, source: initialData.source ?? '' }
    : empty
  )
  const [isLoading, setIsLoading] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: k === 'budget' ? Number(e.target.value) : e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Client name required'); return }
    setIsLoading(true)
    try { await onSubmit(form); onClose() }
    finally { setIsLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit client' : 'Add client'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Full name" value={form.name} onChange={set('name')} required placeholder="Priya & Arjun Sharma" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Email" type="email" value={form.email} onChange={set('email')} placeholder="couple@example.com" />
          <Input label="Phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
        </div>
        <Select label="Status" value={form.status} onChange={set('status')} options={STATUS_OPTIONS} />
        <Input label="Approximate budget (₹)" type="number" value={form.budget?.toString()} onChange={set('budget')} placeholder="0" />
        <Input label="How they found you" value={form.source} onChange={set('source')} placeholder="Referral, Instagram, …" />
        <Textarea label="Notes" value={form.notes} onChange={set('notes')} placeholder="Preferences, special requirements, follow-up notes…" />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save changes' : 'Add client'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function PlannerClientsPage() {
  return (
    <PlannerPremiumGuard feature="clients">
      <ClientsContent />
    </PlannerPremiumGuard>
  )
}

function ClientsContent() {
  const { clients, isLoading, addClient, updateClient, removeClient } = usePlannerClients()
  const [addOpen, setAddOpen] = useState(false)
  const [editClient, setEditClient] = useState<PlannerClient | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PlannerClient | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [statusFilter, setStatusFilter] = useState<PlannerClient['status'] | ''>('')
  const [view, setView] = useState<'list' | 'pipeline'>('list')

  const filtered = statusFilter ? clients.filter(c => c.status === statusFilter) : clients
  const leads   = clients.filter(c => c.status === 'lead').length
  const active  = clients.filter(c => c.status === 'active').length
  const done    = clients.filter(c => c.status === 'completed').length

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto animate-slide-up">
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} total · ${active} active · ${leads} leads`}
        action={<ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" />Add client</ShimmerButton>}
        decoration={<Users className="h-12 w-12" style={{ color: 'var(--info)', opacity: 0.15 }} />}
      />

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, padding: 4, borderRadius: 12, background: 'var(--bg-muted)', width: 'fit-content' }}>
        {(['list', 'pipeline'] as const).map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            padding: '6px 16px', borderRadius: 8, fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
            fontWeight: 500, cursor: 'pointer', border: 'none', transition: 'all 150ms ease',
            background: view === v ? 'var(--bg-card)' : 'transparent',
            color: view === v ? 'var(--text-primary)' : 'var(--text-muted)',
            boxShadow: view === v ? 'var(--shadow-sm)' : 'none',
          }}>{v === 'list' ? 'List' : 'Pipeline'}</button>
        ))}
      </div>

      {/* Status filter chips */}
      {clients.length > 0 && view === 'list' && (
        <div
          role="group"
          aria-label="Filter clients by status"
          className="flex flex-wrap gap-2 mb-5"
        >
          {(['', 'lead', 'active', 'completed'] as const).map(s => (
            <button key={s}
              onClick={() => setStatusFilter(s)}
              aria-pressed={statusFilter === s}
              className="text-xs px-3 py-1.5 rounded-full border transition-all"
              style={{
                background: statusFilter === s ? 'var(--info)' : 'var(--bg-muted)',
                color: statusFilter === s ? '#fff' : 'var(--text-muted)',
                borderColor: statusFilter === s ? 'var(--info)' : 'var(--border)',
                fontFamily: 'var(--font-sans)', cursor: 'pointer',
              }}>
              {s === '' ? `All (${clients.length})` : `${STATUS_META[s].label} (${s === 'lead' ? leads : s === 'active' ? active : done})`}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-40" />)}
        </div>
      ) : clients.length === 0 ? (
        <div style={{ padding: '32px 24px', borderRadius: 16, border: '1px solid var(--border)',
          background: 'var(--bg-card)', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 52, height: 52, borderRadius: 14,
            background: 'color-mix(in srgb, var(--info) 12%, transparent)', marginBottom: 16 }}>
            <Users className="h-6 w-6" style={{ color: 'var(--info)' }} />
          </div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 600,
            color: 'var(--text-primary)', marginBottom: 6 }}>
            Track every lead and client
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)',
            lineHeight: 1.6, maxWidth: 400, margin: '0 auto 20px' }}>
            Add a lead when a family first contacts you. Move them to Active when booked.
            The pipeline view shows your conversion at a glance.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, maxWidth: 480,
            margin: '0 auto 24px', textAlign: 'left' }}>
            {[
              { status: 'lead', label: 'Lead', desc: 'First contact, not yet booked', color: 'var(--info)' },
              { status: 'active', label: 'Active', desc: 'Confirmed — planning in progress', color: 'var(--success)' },
              { status: 'completed', label: 'Done', desc: 'Wedding over, archived', color: 'var(--text-muted)' },
            ].map(s => (
              <div key={s.status} style={{ padding: '10px 12px', borderRadius: 10,
                background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.color, marginBottom: 5 }} />
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600,
                  color: 'var(--text-primary)', marginBottom: 2 }}>{s.label}</p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--text-muted)',
                  lineHeight: 1.4 }}>{s.desc}</p>
              </div>
            ))}
          </div>
          <ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}>
            <Plus className="h-4 w-4 mr-1.5" />Add first client
          </ShimmerButton>
        </div>
      ) : (
        <>
          {view === 'list' && (
            <>
              <SectionLabel count={filtered.length}>
                {statusFilter ? STATUS_META[statusFilter].label : 'All clients'}
              </SectionLabel>
              <div className="grid sm:grid-cols-2 gap-4">
                {filtered.map((client, i) => {
                  const s = STATUS_META[client.status]
                  return (
                    <MagicCard key={client.id}
                      className="rounded-2xl border group animate-slide-up"
                      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', padding: '1.125rem 1.25rem', animationDelay: `${i * 50}ms`, borderLeft: `3px solid ${s.color}` }}
                      gradientColor={s.color} gradientOpacity={0.05}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                              style={{ background: `color-mix(in srgb, ${s.color} 12%, transparent)`, color: s.color, fontFamily: 'var(--font-sans)' }}>
                              {s.label}
                            </span>
                            {client.source && (
                              <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>via {client.source}</span>
                            )}
                          </div>
                          <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {client.name}
                          </p>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-within:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" onClick={() => setEditClient(client)} aria-label={`Edit ${client.name}`}>
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(client)}
                            aria-label={`Delete ${client.name}`}
                            style={{ color: 'var(--danger)' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        {client.email && (
                          <a href={`mailto:${client.email}`} className="flex items-center gap-1.5"
                            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textDecoration: 'none' }}>
                            <Mail className="h-3 w-3" />{client.email}
                          </a>
                        )}
                        {client.phone && (
                          <a href={`tel:${client.phone}`} className="flex items-center gap-1.5"
                            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textDecoration: 'none' }}>
                            <Phone className="h-3 w-3" />{client.phone}
                          </a>
                        )}
                        {client.weddingDate && (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {formatDate(client.weddingDate)}
                              {client.weddingName && ` · ${client.weddingName}`}
                            </span>
                          </div>
                        )}
                        {'weddingId' in client && (client as unknown as { weddingId?: string }).weddingId && (
                          <Link
                            href={`/planner/${(client as unknown as { weddingId: string }).weddingId}`}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8,
                              fontSize: '0.75rem', fontWeight: 600, color: 'var(--info)',
                              fontFamily: 'var(--font-sans)', textDecoration: 'none',
                            }}
                          >
                            Open workspace <ArrowRight className="h-3 w-3" />
                          </Link>
                        )}
                        {client.notes && (
                          <p className="mt-2 text-xs line-clamp-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                            {client.notes}
                          </p>
                        )}
                      </div>
                    </MagicCard>
                  )
                })}
              </div>
            </>
          )}

          {view === 'pipeline' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 16 }}>
              {(['lead', 'active', 'completed'] as const).map(status => {
                const col = clients.filter(c => c.status === status)
                const s = STATUS_META[status]
                return (
                  <div key={status}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600,
                        textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                        {s.label} ({col.length})
                      </p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {col.map(client => {
                        const daysSinceContact = client.createdAt
                          ? Math.floor((Date.now() - new Date(client.createdAt).getTime()) / 86400000)
                          : 0
                        const needsFollowUp = status === 'lead' && daysSinceContact >= 14
                        const weddingId = ('weddingId' in client ? (client as unknown as { weddingId?: string }).weddingId : undefined)

                        return (
                          <div key={client.id}
                            style={{
                              padding: '12px 14px', borderRadius: 12,
                              border: needsFollowUp
                                ? '1px solid color-mix(in srgb, var(--warning) 40%, transparent)'
                                : '1px solid var(--border)',
                              background: needsFollowUp
                                ? 'color-mix(in srgb, var(--warning) 4%, var(--bg-card))'
                                : 'var(--bg-card)',
                              boxShadow: 'var(--shadow-sm)',
                            }}
                          >
                            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                              {client.name}
                            </p>
                            {client.budget && client.budget > 0 && (
                              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                                ₹{(client.budget / 100000).toFixed(1)}L budget
                              </p>
                            )}
                            {needsFollowUp && (
                              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 600,
                                color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Clock style={{ width: 10, height: 10 }} />
                                No contact in {daysSinceContact}d
                              </p>
                            )}
                            {weddingId && (
                              <Link href={`/planner/${weddingId}`}
                                style={{ fontSize: '0.72rem', color: 'var(--info)', fontFamily: 'var(--font-sans)',
                                  fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 6 }}>
                                Workspace <ArrowRight style={{ width: 10, height: 10 }} />
                              </Link>
                            )}
                          </div>
                        )
                      })}
                      {col.length === 0 && (
                        <div style={{ padding: '24px 12px', textAlign: 'center', borderRadius: 12,
                          border: '1px dashed var(--border)', color: 'var(--text-muted)',
                          fontFamily: 'var(--font-sans)', fontSize: '0.78rem' }}>
                          No {s.label.toLowerCase()} clients
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      <ClientFormModal isOpen={addOpen} onClose={() => setAddOpen(false)}
        onSubmit={async d => { await toast.promise(addClient(d), { loading: 'Adding…', success: 'Client added', error: 'Could not add' }) }} />

      {editClient && (
        <ClientFormModal isOpen onClose={() => setEditClient(null)} initialData={editClient}
          onSubmit={async d => { await toast.promise(updateClient(editClient.id, d), { loading: 'Saving…', success: 'Updated', error: 'Could not save' }); setEditClient(null) }} />
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Remove client?"
        description={`${deleteTarget?.name}'s profile will be permanently removed.`}
        confirmLabel="Remove" isDangerous isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleteTarget) return
          setIsDeleting(true)
          try { await toast.promise(removeClient(deleteTarget.id), { loading: 'Removing…', success: 'Removed', error: 'Could not remove' }); setDeleteTarget(null) }
          finally { setIsDeleting(false) }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
