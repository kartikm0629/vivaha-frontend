'use client'
import { useState, useEffect, useCallback } from 'react'
import { templateService } from '../services/template.service'
import type { Template, CreateTemplatePayload } from '../types/template.types'

export function useTemplates(weddingId: string) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try { const data = await templateService.getAll(weddingId); setTemplates(data) }
    catch { setTemplates([]) }
    finally { setIsLoading(false) }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const applyTemplate = async (templateId: string, weddingId: string) => {
    return templateService.apply({ templateId, weddingId })
  }

  const createTemplate = async (payload: CreateTemplatePayload) => {
    const t = await templateService.create(weddingId, payload)
    setTemplates(prev => [...prev, t])
    return t
  }

  const removeTemplate = async (id: string) => {
    await templateService.delete(weddingId, id)
    setTemplates(prev => prev.filter(t => t.id !== id))
  }

  return { templates, isLoading, applyTemplate, createTemplate, removeTemplate, refresh: fetch }
}
