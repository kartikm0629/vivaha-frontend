'use client'
import React, { useState, useEffect } from 'react'
import { Plus, Building2, Phone, Mail, Globe, Edit2, Trash2, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState } from '@/components/ui/empty-state'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { Button } from '@/components/ui/button'
import { SectionLabel } from '@/components/ui/section-label'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { MagicCard } from '@/components/ui/magic-card'
import { FreeLimitBanner } from '@/features/planner/components/FreeLimitBanner'
import { useVendors } from '@/features/vendors/hooks/useVendors'
import { VendorFormModal } from '@/features/vendors/components/VendorFormModal'
import { useAuth } from '@/hooks/useAuth'
import type { Vendor, CreateVendorPayload, VendorCategory } from '@/features/vendors/types/vendor.types'
import { VENDOR_CATEGORY_LABELS, VENDOR_CATEGORY_COLORS } from '@/features/vendors/types/vendor.types'
import { FREE_VENDOR_LIMIT } from '@/features/planner/types/planner.types'
import { useParams } from 'next/navigation'
import { getMilestones, setMilestone, MILESTONES, type MilestoneState, type MilestoneKey } from '@/lib/vendor-milestones'
import { getVendorPrivate, setVendorPrivate, type VendorPrivateData } from '@/lib/vendor-private'

export default function PlannerVendorsPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { vendors, isLoading, addVendor, updateVendor, removeVendor } = useVendors(weddingId)
  const { user } = useAuth()
  const [addOpen, setAddOpen] = useState(false)
  const [editVendor, setEditVendor] = useState<Vendor | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Vendor | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<VendorCategory | ''>('')

  const isPro = user?.plan === 'pro'
  const canAdd = isPro || vendors.length < FREE_VENDOR_LIMIT
  const categories = [...new Set(vendors.map(v => v.category))] as VendorCategory[]
  const filtered = categoryFilter ? vendors.filter(v => v.category === categoryFilter) : vendors

  // Vendor payment milestones
  const [milestones, setMilestonesState] = React.useState<Record<string, MilestoneState>>({})
  useEffect(() => {
    const map: Record<string, MilestoneState> = {}
    vendors.forEach(v => { map[v.id] = getMilestones(weddingId, v.id) })
    setMilestonesState(map)
  }, [vendors, weddingId])

  const toggleMilestone = (vendor: Vendor, key: MilestoneKey) => {
    const current = milestones[vendor.id]?.[key] ?? false
    setMilestone(weddingId, vendor.id, key, !current)
    setMilestonesState(prev => ({ ...prev, [vendor.id]: { ...(prev[vendor.id] ?? {}), [key]: !current } }))
    if (!current && 'vibrate' in navigator) navigator.vibrate(8)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await toast.promise(removeVendor(deleteTarget.id), { loading: 'Removing…', success: 'Vendor removed', error: 'Could not remove' })
      setDeleteTarget(null)
    } finally { setIsDeleting(false) }
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto animate-slide-up">
      <PageHeader
        title="Vendors"
        subtitle={`${vendors.length} vendor${vendors.length !== 1 ? 's' : ''}${!isPro ? ` · ${FREE_VENDOR_LIMIT - vendors.length} free slots remaining` : ''}`}
        action={
          <ShimmerButton
            onClick={canAdd ? () => setAddOpen(true) : undefined}
            disabled={!canAdd}
            style={{ fontSize: 14, opacity: canAdd ? 1 : 0.5 }}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {canAdd ? 'Add vendor' : `Limit reached (${vendors.length}/${FREE_VENDOR_LIMIT})`}
          </ShimmerButton>
        }
        decoration={
          <svg viewBox="0 0 52 40" width="60" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--info)', marginTop: 8 }}>
            <rect x="4" y="12" width="44" height="26" rx="4" strokeWidth="1.5" />
            <path d="M4 20 L48 20" /><path d="M16 12 L16 8 Q16 4 20 4 L32 4 Q36 4 36 8 L36 12" />
            <circle cx="26" cy="30" r="4" />
          </svg>
        }
      />

      <FreeLimitBanner resource="vendors" used={vendors.length} limit={isPro ? 999 : FREE_VENDOR_LIMIT} />

      {/* Category filter */}
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {[{ val: '', lbl: 'All' }, ...categories.map(c => ({ val: c, lbl: VENDOR_CATEGORY_LABELS[c] }))].map(({ val, lbl }) => (
            <button key={val} onClick={() => setCategoryFilter(val as VendorCategory | '')}
              className="text-xs px-3 py-1.5 rounded-full border transition-all"
              style={{
                background: categoryFilter === val ? (val ? VENDOR_CATEGORY_COLORS[val as VendorCategory] : 'var(--info)') : 'var(--bg-muted)',
                color: categoryFilter === val ? '#fff' : 'var(--text-muted)',
                borderColor: categoryFilter === val ? (val ? VENDOR_CATEGORY_COLORS[val as VendorCategory] : 'var(--info)') : 'var(--border)',
                cursor: 'pointer', fontFamily: 'var(--font-sans)',
              }}>
              {lbl}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-40" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-8 w-8" />}
          title={vendors.length === 0 ? 'No vendors added yet' : 'No vendors in this category'}
          description="Add your vendors — caterers, decorators, photographers. Track contacts and payment status."
          action={vendors.length === 0 && canAdd ? { label: 'Add first vendor', onClick: () => setAddOpen(true) } : undefined}
        />
      ) : (
        <>
          <SectionLabel count={filtered.length}>{categoryFilter ? VENDOR_CATEGORY_LABELS[categoryFilter] : 'All vendors'}</SectionLabel>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((vendor, i) => (
              <MagicCard key={vendor.id} className="rounded-2xl border group animate-slide-up"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', borderLeft: `3px solid ${VENDOR_CATEGORY_COLORS[vendor.category]}`, padding: '1.125rem 1.25rem', animationDelay: `${i * 50}ms` }}
                gradientColor={VENDOR_CATEGORY_COLORS[vendor.category]} gradientOpacity={0.05}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="inline-block text-xs px-2 py-0.5 rounded-full mb-1.5"
                      style={{ background: `color-mix(in srgb, ${VENDOR_CATEGORY_COLORS[vendor.category]} 12%, transparent)`, color: VENDOR_CATEGORY_COLORS[vendor.category], fontFamily: 'var(--font-sans)' }}>
                      {VENDOR_CATEGORY_LABELS[vendor.category]}
                    </span>
                    <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>{vendor.name}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => setEditVendor(vendor)} aria-label="Edit"><Edit2 className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(vendor)} aria-label="Delete"
                      style={{ color: 'var(--danger)' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  {vendor.contactName && <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{vendor.contactName}</p>}
                  {vendor.phone && <a href={`tel:${vendor.phone}`} className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textDecoration: 'none' }}><Phone className="h-3 w-3" />{vendor.phone}</a>}
                  {vendor.email && <a href={`mailto:${vendor.email}`} className="flex items-center gap-1.5 truncate" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textDecoration: 'none' }}><Mail className="h-3 w-3" />{vendor.email}</a>}
                  {vendor.notes && <p className="mt-2 text-xs line-clamp-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>{vendor.notes}</p>}
                </div>

                {/* Payment milestones */}
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>
                    Payment milestones
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {MILESTONES.map(m => {
                      const done = milestones[vendor.id]?.[m.key] ?? false
                      return (
                        <button
                          key={m.key}
                          onClick={() => toggleMilestone(vendor, m.key)}
                          style={{
                            fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 20,
                            cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 120ms ease',
                            border: done ? 'none' : '1px solid var(--border)',
                            background: done ? 'var(--success)' : 'transparent',
                            color: done ? '#fff' : 'var(--text-muted)',
                          }}
                          aria-pressed={done}
                        >
                          {m.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Private vendor rate card + reliability note (Pro only) */}
                {isPro && (
                  <VendorPrivatePanel weddingId={weddingId} vendorId={vendor.id} />
                )}
              </MagicCard>
            ))}
          </div>
        </>
      )}

      <button className="fab md:hidden" onClick={() => canAdd && setAddOpen(true)} aria-label="Add vendor" disabled={!canAdd}>
        <Plus className="h-6 w-6" />
      </button>

      <VendorFormModal isOpen={addOpen} onClose={() => setAddOpen(false)}
        onSubmit={async (data: CreateVendorPayload) => {
          await toast.promise(addVendor(data), { loading: 'Adding…', success: `${data.name} added`, error: 'Could not add' })
        }} />

      {editVendor && (
        <VendorFormModal isOpen={!!editVendor} onClose={() => setEditVendor(null)} initialData={editVendor}
          onSubmit={async (data: CreateVendorPayload) => {
            await toast.promise(updateVendor(editVendor.id, data), { loading: 'Saving…', success: 'Updated', error: 'Could not save' })
            setEditVendor(null)
          }} />
      )}

      <ConfirmDialog isOpen={!!deleteTarget} title="Remove vendor?"
        description={`${deleteTarget?.name} will be permanently removed.`}
        confirmLabel="Remove" isDangerous isLoading={isDeleting}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}

function VendorPrivatePanel({ weddingId, vendorId }: { weddingId: string; vendorId: string }) {
  const [showPrivate, setShowPrivate] = useState(false)
  const [privateData, setPrivateDataLocal] = useState<VendorPrivateData>(() => getVendorPrivate(weddingId, vendorId))

  useEffect(() => {
    setPrivateDataLocal(getVendorPrivate(weddingId, vendorId))
  }, [weddingId, vendorId])

  const savePrivate = (updates: Partial<VendorPrivateData>) => {
    const updated = { ...privateData, ...updates }
    setPrivateDataLocal(updated)
    setVendorPrivate(weddingId, vendorId, updated)
  }

  return (
    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
      <button
        onClick={() => setShowPrivate(s => !s)}
        style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600,
          color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.05em' }}
      >
        <Lock style={{ width: 9, height: 9 }} />
        Private · {showPrivate ? 'Hide' : 'Show'}
      </button>

      {showPrivate && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="number"
              placeholder="My rate (₹)"
              defaultValue={privateData.myRate}
              onBlur={e => savePrivate({ myRate: parseFloat(e.target.value) || undefined })}
              style={{ flex: 1, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)',
                background: 'var(--bg-muted)', color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)', fontSize: '0.78rem', outline: 'none' }}
            />
            <input
              type="number"
              placeholder="Commission %"
              defaultValue={privateData.commissionPct}
              onBlur={e => savePrivate({ commissionPct: parseFloat(e.target.value) || undefined })}
              style={{ width: 92, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)',
                background: 'var(--bg-muted)', color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)', fontSize: '0.78rem', outline: 'none' }}
            />
          </div>
          <input
            placeholder="Reliability note (private)"
            defaultValue={privateData.reliabilityNote}
            onBlur={e => savePrivate({ reliabilityNote: e.target.value.trim() || undefined })}
            style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)',
              background: 'var(--bg-muted)', color: 'var(--text-primary)',
              fontFamily: 'var(--font-sans)', fontSize: '0.78rem', outline: 'none' }}
          />
        </div>
      )}
    </div>
  )
}
