'use client'
import { useState, useEffect, useCallback } from 'react'
import { plannerService } from '../services/planner.service'
import type { PlannerWedding } from '../types/planner.types'
import { FREE_WEDDING_LIMIT } from '../types/planner.types'
import { useIsPro } from '@/hooks/useIsPro'

export function usePlannerWeddings() {
  const [weddings, setWeddings] = useState<PlannerWedding[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isPro = useIsPro()

  const fetch = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await plannerService.getMyWeddings()
      setWeddings(data)
    } catch {
      setError('Failed to load weddings')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const canAddWedding = isPro || weddings.length < FREE_WEDDING_LIMIT
  const weddingsUsed = weddings.length
  const weddingLimit = isPro ? Infinity : FREE_WEDDING_LIMIT

  return {
    weddings,
    isLoading,
    error,
    refresh: fetch,
    isPro,
    canAddWedding,
    weddingsUsed,
    weddingLimit,
  }
}
