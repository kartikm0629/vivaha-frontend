export type ActivityAction =
  | 'guest_added'
  | 'guest_updated'
  | 'guest_removed'
  | 'budget_updated'
  | 'expense_added'
  | 'task_completed'
  | 'task_added'
  | 'member_invited'
  | 'member_joined'
  | 'event_added'
  | 'event_updated'
  | 'accommodation_added'
  | 'shagun_added'
  | 'wedding_created'
  | 'wedding_updated'

export interface ActivityLog {
  id: string
  weddingId: string
  userId: string
  userName: string
  action: ActivityAction
  description: string
  metadata?: Record<string, unknown>
  createdAt: string
}
