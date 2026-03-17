import { get, post, put, del } from '@/services/api-client'
import type { Template, CreateTemplatePayload, ApplyTemplatePayload } from '../types/template.types'
import { BUILT_IN_TEMPLATES } from '../types/template.types'

export const templateService = {
  /** Returns built-in templates + any custom user templates */
  getAll: async (weddingId: string): Promise<Template[]> => {
    try {
      const custom = await get<Template[]>(`/weddings/${weddingId}/templates`)
      return [...BUILT_IN_TEMPLATES, ...custom]
    } catch {
      return BUILT_IN_TEMPLATES
    }
  },

  getById: (id: string): Template | undefined =>
    BUILT_IN_TEMPLATES.find(t => t.id === id),

  create: (weddingId: string, payload: CreateTemplatePayload) =>
    post<Template>(`/weddings/${weddingId}/templates`, payload),

  update: (weddingId: string, id: string, payload: Partial<CreateTemplatePayload>) =>
    put<Template>(`/weddings/${weddingId}/templates/${id}`, payload),

  delete: (weddingId: string, id: string) =>
    del<void>(`/weddings/${weddingId}/templates/${id}`),

  /** Applies a template — creates tasks from checklist items */
  apply: (payload: ApplyTemplatePayload) =>
    post<{ tasksCreated: number }>(`/weddings/${payload.weddingId}/templates/apply`, payload),
}
