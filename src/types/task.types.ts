export type TaskPriority = 'high' | 'medium' | 'low'

export type TaskStatus = 'pending' | 'in_progress' | 'completed'

export interface Task {
  id: string
  weddingId: string
  title: string
  assignedMemberId?: string
  assignedMemberName?: string
  dueDate?: string
  status: TaskStatus
  priority?: TaskPriority
  notes?: string
  assignedTo?: 'me' | 'partner' | 'together' | null
  createdAt: string
  updatedAt: string
}

export interface CreateTaskPayload {
  title: string
  assignedMemberId?: string
  dueDate?: string
  status?: TaskStatus
  priority?: TaskPriority
  notes?: string
  assignedTo?: 'me' | 'partner' | 'together' | null
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>
