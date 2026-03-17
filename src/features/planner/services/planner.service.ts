import { get, post, put, del } from '@/services/api-client'
import type {
  PlannerWedding, PlannerClient, PlannerTeamMember,
  PlannerAnalytics, PlannerReport
} from '../types/planner.types'
import type { CreateWeddingPayload } from '@/types/wedding.types'

export const plannerService = {
  // Multi-wedding management
  getMyWeddings: () =>
    get<PlannerWedding[]>('/planner/weddings'),

  createWedding: (payload: CreateWeddingPayload) =>
    post<PlannerWedding>('/planner/weddings', payload),

  // Client CRM
  getClients: () =>
    get<PlannerClient[]>('/planner/clients'),

  createClient: (payload: Omit<PlannerClient, 'id' | 'createdAt'>) =>
    post<PlannerClient>('/planner/clients', payload),

  updateClient: (id: string, payload: Partial<PlannerClient>) =>
    put<PlannerClient>(`/planner/clients/${id}`, payload),

  deleteClient: (id: string) =>
    del<void>(`/planner/clients/${id}`),

  // Analytics
  getAnalytics: () =>
    get<PlannerAnalytics>('/planner/analytics'),

  // Team
  getTeam: () =>
    get<PlannerTeamMember[]>('/planner/team'),

  inviteTeamMember: (email: string, role: PlannerTeamMember['role']) =>
    post<PlannerTeamMember>('/planner/team/invite', { email, role }),

  removeTeamMember: (id: string) =>
    del<void>(`/planner/team/${id}`),

  assignWedding: (memberId: string, weddingId: string) =>
    post<void>(`/planner/team/${memberId}/assign`, { weddingId }),

  // Reports
  getReports: () =>
    get<PlannerReport[]>('/planner/reports'),

  generateReport: (type: PlannerReport['type'], weddingId?: string) =>
    post<PlannerReport>('/planner/reports/generate', { type, weddingId }),
}
