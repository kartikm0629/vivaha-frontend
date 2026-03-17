const KEY = (weddingId: string, vendorId: string) => `vivaha:handoff:${weddingId}:${vendorId}`

export function getHandoffState(weddingId: string, vendorId: string): import('@/features/vendors/types/vendor.types').HandoffState {
  if (typeof window === 'undefined') return 'none'
  return (localStorage.getItem(KEY(weddingId, vendorId)) as import('@/features/vendors/types/vendor.types').HandoffState) ?? 'none'
}

export function setHandoffState(weddingId: string, vendorId: string, state: import('@/features/vendors/types/vendor.types').HandoffState) {
  if (typeof window === 'undefined') return
  if (state === 'none') localStorage.removeItem(KEY(weddingId, vendorId))
  else localStorage.setItem(KEY(weddingId, vendorId), state)
}
