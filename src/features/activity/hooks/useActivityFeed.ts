'use client'
// features/activity/hooks/useActivityFeed.ts
// Wraps the existing activityService with tenant-safe key management
import { useState, useEffect, useCallback } from 'react'
import { activityService } from '@/services/activity.service'
import type { ActivityLog } from '@/types/activity.types'

export function useActivityFeed(weddingId: string, limit = 10) {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try {
      const data = await activityService.getRecent(weddingId, limit)
      setLogs(data)
    } catch {
      setLogs([])
    } finally {
      setIsLoading(false)
    }
  }, [weddingId, limit])

  useEffect(() => { fetch() }, [fetch])

  return { logs, isLoading, refresh: fetch }
}
