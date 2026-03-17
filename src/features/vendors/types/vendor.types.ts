export type VendorCategory = 'caterer' | 'decorator' | 'photographer' | 'videographer' | 'venue' | 'band' | 'florist' | 'makeup' | 'transport' | 'other'

export type VendorStatus = 'considering' | 'shortlisted' | 'booked' | 'rejected'

export interface Vendor {
  id: string
  weddingId: string
  name: string
  category: VendorCategory
  status?: VendorStatus
  contactName?: string
  phone?: string
  email?: string
  website?: string
  address?: string
  notes?: string
  linkedEventIds?: string[]
  linkedExpenseIds?: string[]
  createdAt: string
  updatedAt: string
}

export interface CreateVendorPayload {
  name: string
  category: VendorCategory
  status?: VendorStatus
  contactName?: string
  phone?: string
  email?: string
  website?: string
  address?: string
  notes?: string
  linkedEventIds?: string[]
}

export const VENDOR_CATEGORY_LABELS: Record<VendorCategory, string> = {
  caterer: 'Caterer', decorator: 'Decorator', photographer: 'Photographer',
  videographer: 'Videographer', venue: 'Venue', band: 'Band / Music',
  florist: 'Florist', makeup: 'Makeup Artist', transport: 'Transport', other: 'Other',
}

export const VENDOR_CATEGORY_COLORS: Record<VendorCategory, string> = {
  caterer: 'var(--accent-primary)', decorator: '#7c3aed', photographer: 'var(--info)',
  videographer: '#0e7490', venue: 'var(--success)', band: 'var(--warning)',
  florist: '#be185d', makeup: '#d97706', transport: 'var(--text-muted)', other: 'var(--text-muted)',
}

// Local-only handoff state — stored in localStorage, never sent to API
export type HandoffState = 'none' | 'requested' | 'reviewing'
