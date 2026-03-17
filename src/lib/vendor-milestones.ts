export type MilestoneKey = 'advance' | 'token' | 'installment' | 'final'

export const MILESTONES: { key: MilestoneKey; label: string }[] = [
  { key: 'advance',     label: 'Advance'     },
  { key: 'token',       label: 'Token'       },
  { key: 'installment', label: 'Installment' },
  { key: 'final',       label: 'Final'       },
]

const KEY = (weddingId: string, vendorId: string) => `vivaha:milestones:${weddingId}:${vendorId}`

export type MilestoneState = Partial<Record<MilestoneKey, boolean>>

export function getMilestones(weddingId: string, vendorId: string): MilestoneState {
  if (typeof window === 'undefined') return {}
  try { return JSON.parse(localStorage.getItem(KEY(weddingId, vendorId)) ?? '{}') } catch { return {} }
}

export function setMilestone(weddingId: string, vendorId: string, key: MilestoneKey, paid: boolean) {
  if (typeof window === 'undefined') return
  const current = getMilestones(weddingId, vendorId)
  localStorage.setItem(KEY(weddingId, vendorId), JSON.stringify({ ...current, [key]: paid }))
}
