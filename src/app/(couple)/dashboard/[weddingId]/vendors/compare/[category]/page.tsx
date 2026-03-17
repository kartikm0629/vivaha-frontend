'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, X, Minus } from 'lucide-react'
import { useVendors } from '@/features/vendors/hooks/useVendors'
import { PremiumGuard } from '@/core/premium/PremiumGuard'
import { PageHeader } from '@/components/ui/page-header'
import { VENDOR_CATEGORY_LABELS } from '@/features/vendors/types/vendor.types'
import type { VendorCategory } from '@/features/vendors/types/vendor.types'
import { useParams } from 'next/navigation'

const COMPARE_ROWS = [
  { key: 'price',        label: 'Price'          },
  { key: 'contactName',  label: 'Contact'        },
  { key: 'phone',        label: 'Phone'          },
  { key: 'address',      label: 'Location'       },
  { key: 'notes',        label: 'Notes'          },
] as const

function diffBg(vals: (string | undefined)[]) {
  const nonEmpty = vals.filter(Boolean)
  if (nonEmpty.length < 2) return undefined
  const allSame = nonEmpty.every(v => v === nonEmpty[0])
  return allSame ? undefined : 'rgba(180,83,9,0.06)'
}

function GhostTable() {
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
      <div className="grid grid-cols-3 divide-x" style={{ borderColor: 'var(--border)' }}>
        {['Snapshot Stories', 'Bloom & Petal', 'Zaika Events'].map(name => (
          <div key={name} className="p-4">
            <div className="skeleton h-4 w-28 rounded mb-2" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
        ))}
      </div>
      {['Price', 'Contact', 'Location', 'Notes'].map(row => (
        <div key={row} className="grid grid-cols-3 divide-x border-t" style={{ borderColor: 'var(--border)' }}>
          {[0,1,2].map(i => (
            <div key={i} className="p-3">
              <div className="skeleton h-3 w-full rounded" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function VendorComparePage() {
  const { weddingId, category: categoryParam } = useParams<{ weddingId: string; category: string }>()
  const { vendors } = useVendors(weddingId)
  const category = categoryParam as VendorCategory
  const inCategory = vendors.filter(v => v.category === category).slice(0, 3)

  return (
    <PremiumGuard feature="vendor_compare" ghostContent={<GhostTable />}>
      <div className="p-4 md:p-6 max-w-4xl mx-auto animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href={`/dashboard/${weddingId}/vendors`}
            className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
            style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
            aria-label="Back to vendors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Compare {VENDOR_CATEGORY_LABELS[category] ?? category}
            </h1>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {inCategory.length} vendor{inCategory.length !== 1 ? 's' : ''} in this category
            </p>
          </div>
        </div>

        {inCategory.length < 2 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center rounded-2xl mb-5"
              style={{ width: 64, height: 64, background: 'var(--accent-muted)' }}>
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round">
                <rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="18" rx="2"/>
              </svg>
            </div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
              {inCategory.length === 0
                ? `No ${VENDOR_CATEGORY_LABELS[category]?.toLowerCase() ?? category} vendors yet`
                : `Only one ${VENDOR_CATEGORY_LABELS[category]?.toLowerCase() ?? category} added`}
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
              Add at least 2 to compare them side by side.
            </p>
            <Link
              href={`/dashboard/${weddingId}/vendors`}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '10px 20px', borderRadius: 12, textDecoration: 'none',
                background: 'var(--accent-primary)', color: '#fff',
                fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 600,
              }}
            >
              Add vendors →
            </Link>
          </div>
        ) : (
          <div
            className="hide-scrollbar rounded-2xl border overflow-x-auto"
            style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
            role="region"
            aria-label="Vendor comparison table (scroll horizontally)"
          >
            <table className="w-full min-w-[480px]" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th
                    className="px-4 py-3 text-left w-28 sticky left-0 z-20"
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      background: 'var(--bg-muted)',
                      boxShadow: '1px 0 0 var(--border)',
                    }}
                  >
                    Criteria
                  </th>
                  {inCategory.map(v => (
                    <th key={v.id} className="px-4 py-3 text-left" style={{ background: 'var(--bg-muted)' }}>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {v.name}
                      </p>
                      {v.status && (
                        <span className="text-xs px-1.5 py-0.5 rounded-md"
                          style={{
                            background: v.status === 'booked' ? 'rgba(45,122,79,0.12)'
                              : v.status === 'shortlisted' ? 'rgba(180,83,9,0.10)'
                              : 'var(--bg-hover)',
                            color: v.status === 'booked' ? 'var(--success)'
                              : v.status === 'shortlisted' ? 'var(--warning)'
                              : 'var(--text-muted)',
                            fontFamily: 'var(--font-sans)',
                            fontWeight: 500,
                          }}>
                          {v.status}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map(row => {
                  const vals = inCategory.map(v => (v as unknown as Record<string, unknown>)[row.key] as string | undefined)
                  const bg = diffBg(vals)
                  return (
                    <tr key={row.key} style={{ borderTop: '1px solid var(--border)', background: bg }}>
                      <td
                        className="px-4 py-3 sticky left-0 z-10"
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.78rem',
                          fontWeight: 500,
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          background: bg ? 'color-mix(in srgb, var(--bg-muted) 55%, var(--bg-card))' : 'var(--bg-card)',
                          boxShadow: '1px 0 0 var(--border)',
                        }}
                      >
                        {row.label}
                      </td>
                      {vals.map((val, i) => (
                        <td key={i} className="px-4 py-3" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: val ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {val || <Minus className="h-3 w-3 opacity-30" />}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PremiumGuard>
  )
}
