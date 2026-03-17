export type NotificationType = 'task_reminder' | 'event_reminder' | 'payment_due' | 'member_joined' | 'system'

export interface Notification {
  id: string
  weddingId: string
  type: NotificationType
  title: string
  body: string
  isRead: boolean
  actionUrl?: string
  createdAt: string
}

export const NOTIFICATION_ICONS: Record<NotificationType, string> = {
  task_reminder:  '✅',
  event_reminder: '📅',
  payment_due:    '💰',
  member_joined:  '👥',
  system:         '🔔',
}
