export interface VendorPrivateData {
  myRate?: number
  commissionPct?: number
  reliabilityNote?: string
}

const KEY = (weddingId: string, vendorId: string) => `vivaha:vendor-private:${weddingId}:${vendorId}`

export function getVendorPrivate(weddingId: string, vendorId: string): VendorPrivateData {
  if (typeof window === 'undefined') return {}
  try { return JSON.parse(localStorage.getItem(KEY(weddingId, vendorId)) ?? '{}') as VendorPrivateData }
  catch { return {} }
}

export function setVendorPrivate(weddingId: string, vendorId: string, data: VendorPrivateData) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEY(weddingId, vendorId), JSON.stringify(data))
}

