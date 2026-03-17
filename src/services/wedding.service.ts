import { get, post, put, del } from './api-client'
import type { Wedding, WeddingStats, CreateWeddingPayload } from '@/types/wedding.types'

export const weddingService = {
  getAll: () => get<Wedding[]>('/weddings'),

  getById: (id: string) => get<Wedding>(`/weddings/${id}`),

  getStats: (id: string) => get<WeddingStats>(`/weddings/${id}/stats`),

  create: (payload: CreateWeddingPayload) => post<Wedding>('/weddings', payload),

  update: (id: string, payload: Partial<CreateWeddingPayload>) =>
    put<Wedding>(`/weddings/${id}`, payload),

  delete: (id: string) => del<void>(`/weddings/${id}`),
}
