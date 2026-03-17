import { get } from './api-client'
import type { ActivityLog } from '@/types/activity.types'

export const activityService = {
  getAll: (weddingId: string, params?: { limit?: number; offset?: number }) => {
    const qs = params ? '?' + Object.entries(params).map(([k,v]) => `${k}=${v}`).join('&') : ''
    return get<ActivityLog[]>(`/weddings/${weddingId}/activity${qs}`)
  },

  getRecent: (weddingId: string, limit = 10) =>
    get<ActivityLog[]>(`/weddings/${weddingId}/activity?limit=${limit}`),
}
