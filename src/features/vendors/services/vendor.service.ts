import { get, post, put, del } from '@/services/api-client'
import type { Vendor, CreateVendorPayload } from '../types/vendor.types'

export const vendorService = {
  getAll: (weddingId: string) => get<Vendor[]>(`/weddings/${weddingId}/vendors`),
  getById: (weddingId: string, id: string) => get<Vendor>(`/weddings/${weddingId}/vendors/${id}`),
  create: (weddingId: string, payload: CreateVendorPayload) => post<Vendor>(`/weddings/${weddingId}/vendors`, payload),
  update: (weddingId: string, id: string, payload: Partial<CreateVendorPayload>) => put<Vendor>(`/weddings/${weddingId}/vendors/${id}`, payload),
  delete: (weddingId: string, id: string) => del<void>(`/weddings/${weddingId}/vendors/${id}`),
}
