export interface PlannerWedding {
  id: string
  name: string
  coupleNames: string
  date: string
  city: string
  status: 'active' | 'completed' | 'upcoming'
  guestCount: number
  budgetTotal: number
  tasksCompleted: number
  tasksTotal: number
  createdAt: string
}

export interface PlannerClient {
  id: string
  name: string
  email: string
  phone?: string
  weddingId?: string
  weddingName?: string
  weddingDate?: string
  status: 'lead' | 'active' | 'completed'
  notes?: string
  budget?: number
  source?: string
  createdAt: string
}

export interface PlannerTeamMember {
  id: string
  name: string
  email: string
  role: 'co-planner' | 'assistant' | 'coordinator'
  assignedWeddingIds: string[]
  joinedAt: string
}

export interface PlannerAnalytics {
  totalWeddings: number
  activeWeddings: number
  completedWeddings: number
  totalRevenue: number
  monthlyRevenue: number
  averageBudget: number
  totalClients: number
  taskCompletionRate: number
  revenueByMonth: { month: string; amount: number }[]
  weddingsByStatus: { status: string; count: number }[]
}

export interface PlannerReport {
  id: string
  name: string
  type: 'wedding_summary' | 'financial' | 'client_list' | 'task_report' | 'run_sheet'
  weddingId?: string
  generatedAt: string
  downloadUrl?: string
}

export const FREE_WEDDING_LIMIT = 1
export const FREE_VENDOR_LIMIT = 10
