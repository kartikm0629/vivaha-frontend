import { get, put } from '@/services/api-client'
import type { Notification } from '../types/notification.types'

export const notificationService = {
  getAll: (weddingId: string) =>
    get<Notification[]>(`/weddings/${weddingId}/notifications`),

  markRead: (weddingId: string, notificationId: string) =>
    put<void>(`/weddings/${weddingId}/notifications/${notificationId}/read`, {}),

  markAllRead: (weddingId: string) =>
    put<void>(`/weddings/${weddingId}/notifications/read-all`, {}),
}
