'use client'
import React, { useEffect, useState } from 'react'
import { Plus, Building2, Phone, Mail, Globe, Edit2, Trash2, Send, Clock, Clipboard } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState } from '@/components/ui/empty-state'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { Button } from '@/components/ui/button'
import { SectionLabel } from '@/components/ui/section-label'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { MagicCard } from '@/components/ui/magic-card'
import { PremiumGuard } from '@/core/premium/PremiumGuard'
import { useVendors } from '@/features/vendors/hooks/useVendors'
import { VendorFormModal } from '@/features/vendors/components/VendorFormModal'
import { useModalContext } from '@/context/ModalContext'
import type { Vendor, CreateVendorPayload, VendorCategory } from '@/features/vendors/types/vendor.types'
import { VENDOR_CATEGORY_LABELS, VENDOR_CATEGORY_COLORS } from '@/features/vendors/types/vendor.types'
import { InlineLockBadge } from '@/core/premium/PremiumGuard'
import { useIsPro } from '@/hooks/useIsPro'
import Link from 'next/link'
import { getHandoffState, setHandoffState } from '@/lib/vendor-handoff'
import { getMilestones, setMilestone, MILESTONES, type MilestoneState } from '@/lib/vendor-milestones'
import { useParams } from 'next/navigation'

function GhostVendors() {
  const ghosts = [
    { name: 'Snapshot Stories',    category: 'Photographer', price: '₹2.8L', status: 'Shortlisted', statusColor: 'rgba(180,83,9,0.1)',  statusText: 'var(--warning)' },
    { name: 'Bloom & Petal Décor', category: 'Decorator',    price: '₹1.4L', status: 'Shortlisted', statusColor: 'rgba(180,83,9,0.1)',  statusText: 'var(--warning)' },
    { name: 'Zaika Events',        category: 'Caterer',      price: '₹4.2L', status: 'Booked ✓',    statusColor: 'rgba(45,122,79,0.1)', statusText: 'var(--success)' },
  ]
  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {ghosts.map(v => (
        <div key={v.name}
          style={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-card)', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{v.name}</div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>{v.category}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{v.price}</div>
          </div>
          <span style={{
            display: 'inline-block', marginTop: 8, fontSize: 10, fontWeight: 600,
            padding: '2px 8px', borderRadius: 20,
            background: v.statusColor, color: v.statusText,
            fontFamily: 'var(--font-sans)',
          }}>
            {v.status}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function VendorsPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { vendors, isLoading, addVendor, updateVendor, removeVendor } = useVendors(weddingId)
  const [addOpen, setAddOpen] = useState(false)
  const [editVendor, setEditVendor] = useState<Vendor | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Vendor | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<VendorCategory | ''>('')
  const isPro = useIsPro()

  // Fix 1C: Handoff states
  const [handoffStates, setHandoffStates] = React.useState<Record<string, string>>({})

  React.useEffect(() => {
    const map: Record<string, string> = {}
    vendors.forEach(v => { map[v.id] = getHandoffState(weddingId, v.id) })
    setHandoffStates(map)
  }, [vendors, weddingId])

  const requestHandoff = (vendor: Vendor) => {
    setHandoffState(weddingId, vendor.id, 'requested')
    setHandoffStates(prev => ({ ...prev, [vendor.id]: 'requested' }))
    if ('vibrate' in navigator) navigator.vibrate(10)
    toast(`Partner nudged on ${vendor.name}`, { icon: '→' })
  }

  const clearHandoff = (vendor: Vendor) => {
    setHandoffState(weddingId, vendor.id, 'none')
    setHandoffStates(prev => ({ ...prev, [vendor.id]: 'none' }))
  }

  // Fix 5B: Milestone states
  const [milestones, setMilestones] = React.useState<Record<string, MilestoneState>>({})

  React.useEffect(() => {
    const map: Record<string, MilestoneState> = {}
    vendors.forEach(v => { map[v.id] = getMilestones(weddingId, v.id) })
    setMilestones(map)
  }, [vendors, weddingId])

  const toggleMilestone = (vendor: Vendor, key: import('@/lib/vendor-milestones').MilestoneKey) => {
    const current = milestones[vendor.id]?.[key] ?? false
    setMilestone(weddingId, vendor.id, key, !current)
    setMilestones(prev => ({ ...prev, [vendor.id]: { ...(prev[vendor.id] ?? {}), [key]: !current } }))
    if (!current && 'vibrate' in navigator) navigator.vibrate(8)
  }

  // Fix 3: Quick capture state
  const [captureOpen, setCaptureOpen] = React.useState(false)
  const [captureText, setCaptureText] = React.useState('')
  const [captureVendorName, setCaptureVendorName] = React.useState('')
  const [capturedName, setCapturedName] = React.useState<string | undefined>(undefined)

  const openCapture = async () => {
    setCaptureOpen(true)
    try {
      const text = await navigator.clipboard.readText()
      if (text && text.length < 200) setCaptureText(text)
    } catch { /* clipboard read may be denied */ }
  }

  const submitCapture = () => {
    const name = captureVendorName.trim() || captureText.split('\n')[0].trim().slice(0, 80)
    if (!name) return
    setCaptureOpen(false)
    setCaptureText('')
    setCaptureVendorName('')
    setAddOpen(true)
    setCapturedName(name)
  }
  const { register } = useModalContext()

  useEffect(() => register('vendors' as Parameters<typeof register>[0], () => setAddOpen(true)), [register])

  const filtered = categoryFilter ? vendors.filter(v => v.category === categoryFilter) : vendors
  const categories = [...new Set(vendors.map(v => v.category))] as VendorCategory[]

  const handleDelete = async () => {
    if (!deleteTarget) return
    if ('vibrate' in navigator) navigator.vibrate([20, 10, 20])
    setIsDeleting(true)
    try {
      await toast.promise(removeVendor(deleteTarget.id), { loading: 'Removing…', success: 'Vendor removed', error: 'Could not remove' })
      setDeleteTarget(null)
    } finally { setIsDeleting(false) }
  }

  return (
    <PremiumGuard feature="vendors" ghostContent={<GhostVendors />}>
      <div className="p-4 md:p-6 max-w-5xl mx-auto animate-slide-up">
        <PageHeader
          title="Vendors"
          subtitle={isLoading ? 'Loading…' : `${vendors.length} vendor${vendors.length !== 1 ? 's' : ''} tracked`}
          action={
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={openCapture}
                aria-label="Quick capture"
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 36, height: 36, borderRadius: 10,
                  border: '1px solid var(--border)', background: 'var(--bg-muted)',
                  color: 'var(--text-muted)', cursor: 'pointer',
                  transition: 'background 150ms ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-muted)')}
              >
                <Clipboard style={{ width: 15, height: 15 }} />
              </button>
              <ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}>
                <Plus className="h-4 w-4 mr-1.5" />Add Vendor
              </ShimmerButton>
            </div>
          }
          decoration={
            <svg viewBox="0 0 52 40" width="60" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-primary)', marginTop: 8 }}>
              <rect x="4" y="12" width="44" height="26" rx="4" strokeWidth="1.5" />
              <path d="M4 20 L48 20" />
              <path d="M16 12 L16 8 Q16 4 20 4 L32 4 Q36 4 36 8 L36 12" />
              <circle cx="26" cy="30" r="4" />
            </svg>
          }
        />

        {/* Category filter */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-5">
            <button
              onClick={() => setCategoryFilter('')}
              className="text-xs px-3 py-1.5 rounded-full border transition-all"
              style={{
                background: categoryFilter === '' ? 'var(--accent-primary)' : 'var(--bg-muted)',
                color: categoryFilter === '' ? '#fff' : 'var(--text-muted)',
                borderColor: categoryFilter === '' ? 'var(--accent-primary)' : 'var(--border)',
                fontFamily: 'var(--font-sans)', cursor: 'pointer',
              }}
            >All</button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat === categoryFilter ? '' : cat)}
                className="text-xs px-3 py-1.5 rounded-full border transition-all"
                style={{
                  background: categoryFilter === cat ? VENDOR_CATEGORY_COLORS[cat] : 'var(--bg-muted)',
                  color: categoryFilter === cat ? '#fff' : 'var(--text-muted)',
                  borderColor: categoryFilter === cat ? VENDOR_CATEGORY_COLORS[cat] : 'var(--border)',
                  fontFamily: 'var(--font-sans)', cursor: 'pointer',
                }}
              >
                {VENDOR_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}

        {/* Compare buttons — one per category when 2+ vendors exist */}
        {categories.map(cat => {
          const inCat = vendors.filter(v => v.category === cat)
          if (inCat.length < 1) return null
          return (
            <div key={`compare-${cat}`} className="flex items-center justify-between mb-2">
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {VENDOR_CATEGORY_LABELS[cat] ?? cat}
              </span>
              <div style={{ position: 'relative', display: 'inline-flex' }}>
                <Link
                  href={isPro ? `/dashboard/${weddingId}/vendors/compare/${cat}` : '#'}
                  onClick={!isPro ? (e) => e.preventDefault() : undefined}
                  style={{
                    fontSize: 12, fontWeight: 500,
                    padding: '4px 12px', borderRadius: 20,
                    border: `1px solid ${isPro ? 'var(--accent-primary)' : 'var(--border)'}`,
                    color: isPro ? 'var(--accent-primary)' : 'var(--text-muted)',
                    fontFamily: 'var(--font-sans)',
                    textDecoration: 'none',
                    opacity: isPro ? 1 : 0.6,
                    pointerEvents: isPro ? 'auto' : 'none',
                    display: 'inline-block',
                  }}
                >
                  Compare →
                </Link>
                {!isPro && <InlineLockBadge />}
              </div>
            </div>
          )
        })}

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
                <div className="skeleton h-4 w-24 rounded mb-3" />
                <div className="skeleton h-6 w-40 rounded mb-2" />
                <div className="skeleton h-3 w-32 rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Building2 className="h-8 w-8" />}
            title={vendors.length === 0 ? 'No vendors added yet' : 'No vendors in this category'}
            description="Add your vendors — caterers, decorators, photographers. Track contacts and payment status."
            action={vendors.length === 0 ? { label: 'Add first vendor', onClick: () => setAddOpen(true) } : undefined}
          />
        ) : (
          <>
            <SectionLabel count={filtered.length}>
              {categoryFilter ? VENDOR_CATEGORY_LABELS[categoryFilter] : 'All vendors'}
            </SectionLabel>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((vendor, i) => (
                <MagicCard
                  key={vendor.id}
                  className="animate-slide-up rounded-2xl border group"
                  style={{
                    background: 'var(--bg-card)',
                    borderColor: 'var(--border)',
                    borderLeft: vendor.status === 'booked'
                      ? '3px solid var(--success)'
                      : vendor.status === 'shortlisted'
                      ? '3px solid var(--warning)'
                      : `3px solid ${VENDOR_CATEGORY_COLORS[vendor.category]}`,
                    padding: '1.125rem 1.25rem',
                    animationDelay: `${i * 50}ms`,
                    opacity: vendor.status === 'rejected' ? 0.55 : 1,
                    transition: 'opacity 300ms ease',
                    position: 'relative',
                  }}
                  gradientColor={VENDOR_CATEGORY_COLORS[vendor.category]}
                  gradientOpacity={0.05}
                >
                  {vendor.status === 'booked' && (
                    <div style={{
                      position: 'absolute', top: 8, right: 8,
                      width: 20, height: 20, borderRadius: '50%',
                      background: 'var(--success)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '2px solid var(--bg-card)',
                      zIndex: 1,
                    }}>
                      <svg viewBox="0 0 10 10" width="9" height="9" fill="none" stroke="#fff" strokeWidth="2">
                        <polyline points="1.5 5 4 7.5 8.5 2.5" />
                      </svg>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span
                        className="inline-block text-xs px-2 py-0.5 rounded-full mb-1.5"
                        style={{
                          background: `color-mix(in srgb, ${VENDOR_CATEGORY_COLORS[vendor.category]} 12%, transparent)`,
                          color: VENDOR_CATEGORY_COLORS[vendor.category],
                          fontFamily: 'var(--font-sans)',
                        }}
                      >
                        {VENDOR_CATEGORY_LABELS[vendor.category]}
                      </span>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {vendor.name}
                      </p>
                      {vendor.status && vendor.status !== 'considering' && (
                        <span style={{
                          display: 'inline-block', marginTop: 4, fontSize: 10, fontWeight: 600,
                          padding: '2px 8px', borderRadius: 20, fontFamily: 'var(--font-sans)',
                          background: vendor.status === 'booked'     ? 'rgba(45,122,79,0.10)'
                                    : vendor.status === 'shortlisted' ? 'rgba(180,83,9,0.10)'
                                    : 'var(--bg-muted)',
                          color: vendor.status === 'booked'     ? 'var(--success)'
                               : vendor.status === 'shortlisted' ? 'var(--warning)'
                               : 'var(--text-muted)',
                        }}>
                          {vendor.status === 'booked' ? 'Booked ✓' : vendor.status === 'shortlisted' ? 'Shortlisted' : 'Rejected'}
                        </span>
                      )}
                    {/* Fix 1C: Handoff UI — shortlisted only */}
                    {vendor.status === 'shortlisted' && (() => {
                      const hs = handoffStates[vendor.id] ?? 'none'
                      return (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                          {hs === 'none' ? (
                            <button
                              onClick={e => { e.stopPropagation(); requestHandoff(vendor) }}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                fontSize: 12, fontWeight: 500, fontFamily: 'var(--font-sans)',
                                padding: '5px 12px', borderRadius: 20,
                                background: 'var(--bg-muted)', color: 'var(--text-secondary)',
                                border: '1px solid var(--border)', cursor: 'pointer',
                                transition: 'background 150ms ease',
                              }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-muted)')}
                            >
                              <Send style={{ width: 11, height: 11 }} />
                              Get partner&apos;s input
                            </button>
                          ) : (
                            <button
                              onClick={e => { e.stopPropagation(); clearHandoff(vendor) }}
                              title="Mark as reviewed"
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                fontSize: 12, fontWeight: 500, fontFamily: 'var(--font-sans)',
                                padding: '5px 12px', borderRadius: 20,
                                background: 'color-mix(in srgb, var(--warning) 10%, transparent)',
                                color: 'var(--warning)',
                                border: '1px solid color-mix(in srgb, var(--warning) 25%, transparent)',
                                cursor: 'pointer',
                                animation: 'pulse-subtle 2s ease-in-out infinite',
                              }}
                            >
                              <Clock style={{ width: 11, height: 11 }} />
                              Waiting for partner
                            </button>
                          )}
                        </div>
                      )
                    })()}
                    {/* Fix 5B: Milestone strip — booked only */}
                    {vendor.status === 'booked' && (() => {
                      const ms = milestones[vendor.id] ?? {}
                      const paidCount = MILESTONES.filter(m => ms[m.key]).length
                      return (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>
                            Payments · {paidCount}/{MILESTONES.length}
                          </p>
                          <div style={{ display: 'flex', gap: 4 }}>
                            {MILESTONES.map((m, idx) => {
                              const paid = ms[m.key] ?? false
                              const enabled = idx === 0 || (ms[MILESTONES[idx - 1].key] ?? false)
                              return (
                                <button
                                  key={m.key}
                                  disabled={!enabled}
                                  onClick={e => { e.stopPropagation(); if (enabled) toggleMilestone(vendor, m.key) }}
                                  title={`${m.label} — ${paid ? 'paid' : 'pending'}`}
                                  style={{
                                    flex: 1, height: 24, borderRadius: 6, border: 'none',
                                    cursor: enabled ? 'pointer' : 'default',
                                    background: paid ? 'var(--success)' : enabled ? 'color-mix(in srgb, var(--success) 15%, transparent)' : 'var(--border)',
                                    transition: 'background 150ms ease',
                                    position: 'relative',
                                  }}
                                >
                                  {paid && (
                                    <svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="#fff" strokeWidth="2" style={{ position: 'absolute', inset: 0, margin: 'auto' }}>
                                      <polyline points="1.5 5 4 7.5 8.5 2.5" />
                                    </svg>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                          <div style={{ display: 'flex', gap: 4, marginTop: 3 }}>
                            {MILESTONES.map(m => (
                              <p key={m.key} style={{ flex: 1, fontFamily: 'var(--font-sans)', fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                                {m.label}
                              </p>
                            ))}
                          </div>
                        </div>
                      )
                    })()}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => setEditVendor(vendor)} aria-label="Edit vendor">
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(vendor)}
                        aria-label="Delete vendor"
                        style={{ color: 'var(--danger)' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {vendor.contactName && (
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{vendor.contactName}</p>
                    )}
                    {vendor.phone && (
                      <a href={`tel:${vendor.phone}`} className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textDecoration: 'none' }}>
                        <Phone className="h-3 w-3" />{vendor.phone}
                      </a>
                    )}
                    {vendor.email && (
                      <a href={`mailto:${vendor.email}`} className="flex items-center gap-1.5 truncate" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textDecoration: 'none' }}>
                        <Mail className="h-3 w-3" />{vendor.email}
                      </a>
                    )}
                    {vendor.website && (
                      <a href={vendor.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 truncate" style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem' }}>
                        <Globe className="h-3 w-3" />Website
                      </a>
                    )}
                    {vendor.notes && (
                      <p className="mt-2 text-xs line-clamp-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>{vendor.notes}</p>
                    )}
                  </div>
                </MagicCard>
              ))}
            </div>
          </>
        )}

        <button className="fab md:hidden" onClick={() => setAddOpen(true)} aria-label="Add vendor">
          <Plus className="h-6 w-6" />
        </button>

        <VendorFormModal
          isOpen={addOpen}
          onClose={() => { setAddOpen(false); setCapturedName(undefined) }}
          initialName={capturedName}
          onSubmit={async (data: CreateVendorPayload) => {
            await toast.promise(addVendor(data), { loading: 'Adding…', success: `${data.name} added`, error: 'Could not add vendor' })
            setCapturedName(undefined)
          }}
        />

        {editVendor && (
          <VendorFormModal
            isOpen={!!editVendor}
            onClose={() => setEditVendor(null)}
            initialData={editVendor}
            onSubmit={async (data: CreateVendorPayload) => {
              await toast.promise(updateVendor(editVendor.id, data), { loading: 'Saving…', success: 'Vendor updated', error: 'Could not save' })
              setEditVendor(null)
            }}
          />
        )}

        {/* Fix 3: Quick capture modal */}
        {captureOpen && (
          <div
            onClick={() => setCaptureOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 50,
              background: 'rgba(0,0,0,0.4)',
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            }}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%', maxWidth: 480,
                background: 'var(--bg-card)',
                borderRadius: '20px 20px 0 0',
                padding: '20px 20px 32px',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--border-strong)', margin: '0 auto 20px' }} />
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>
                Quick capture
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                Paste a vendor name, link, or any text from Instagram/WhatsApp
              </p>
              <textarea
                autoFocus
                value={captureText}
                onChange={e => setCaptureText(e.target.value)}
                placeholder="Paste here — e.g. 'Snapshot Stories photography, DM for rates'"
                rows={3}
                style={{
                  width: '100%', resize: 'none', padding: '10px 12px',
                  borderRadius: 10, border: '1px solid var(--border)',
                  background: 'var(--bg-muted)', color: 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)', fontSize: '0.875rem',
                  outline: 'none', boxSizing: 'border-box', marginBottom: 12,
                }}
              />
              <input
                value={captureVendorName}
                onChange={e => setCaptureVendorName(e.target.value)}
                placeholder="Vendor name (optional — we'll extract from above)"
                style={{
                  width: '100%', padding: '10px 12px', marginBottom: 16,
                  borderRadius: 10, border: '1px solid var(--border)',
                  background: 'var(--bg-muted)', color: 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)', fontSize: '0.875rem',
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setCaptureOpen(false)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 10,
                    border: '1px solid var(--border)', background: 'transparent',
                    color: 'var(--text-muted)', fontFamily: 'var(--font-sans)',
                    fontSize: '0.875rem', cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={submitCapture}
                  style={{
                    flex: 2, padding: '10px', borderRadius: 10,
                    background: 'var(--accent-primary)', color: '#fff',
                    border: 'none', fontFamily: 'var(--font-sans)',
                    fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  Add as vendor →
                </button>
              </div>
            </div>
          </div>
        )}

        <ConfirmDialog
          isOpen={!!deleteTarget}
          title="Remove vendor?"
          description={`${deleteTarget?.name} will be permanently removed.`}
          confirmLabel="Remove"
          isDangerous isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </PremiumGuard>
  )
}
