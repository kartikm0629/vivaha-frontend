'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { weddingService } from '@/services/wedding.service'
import type { Wedding, WeddingStats } from '@/types/wedding.types'

interface WeddingContextValue {
  wedding: Wedding | null
  stats: WeddingStats | null
  isLoading: boolean
  error: string | null
  refresh: () => Promise<void>
}

// Exported so hooks/useWedding.ts can consume it directly
export const WeddingContext = createContext<WeddingContextValue | null>(null)

export function WeddingProvider({ weddingId, children }: { weddingId: string; children: ReactNode }) {
  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [stats, setStats] = useState<WeddingStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // useCallback so this can safely live in useEffect dep arrays
  const fetchWedding = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [w, s] = await Promise.all([
        weddingService.getById(weddingId),
        weddingService.getStats(weddingId),
      ])
      setWedding(w)
      setStats(s)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load wedding')
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  // QUERY RESET ON TENANT SWITCH — clear stale data immediately when weddingId changes
  useEffect(() => {
    setWedding(null)
    setStats(null)
    setError(null)
    setIsLoading(true)
    fetchWedding()
  }, [fetchWedding])

  return (
    <WeddingContext.Provider value={{ wedding, stats, isLoading, error, refresh: fetchWedding }}>
      {children}
    </WeddingContext.Provider>
  )
}

export function useWeddingContext() {
  const ctx = useContext(WeddingContext)
  if (!ctx) throw new Error('useWeddingContext must be used within WeddingProvider')
  return ctx
}
