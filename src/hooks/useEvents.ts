'use client'
import { useState, useEffect, useCallback } from 'react'
import { eventService } from '@/services/event.service'
import type { WeddingEvent, CreateEventPayload, UpdateEventPayload } from '@/types/event.types'

export function useEvents(weddingId: string) {
  const [events, setEvents] = useState<WeddingEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try {
      const data = await eventService.getAll(weddingId)
      setEvents(data)
    } catch {
      setError('Failed to load events')
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const addEvent = async (payload: CreateEventPayload) => {
    const event = await eventService.create(weddingId, payload)
    setEvents(prev => [...prev, event])
    return event
  }

  const updateEvent = async (id: string, payload: UpdateEventPayload) => {
    const updated = await eventService.update(weddingId, id, payload)
    setEvents(prev => prev.map(e => e.id === id ? updated : e))
    return updated
  }

  const removeEvent = async (id: string) => {
    await eventService.delete(weddingId, id)
    setEvents(prev => prev.filter(e => e.id !== id))
  }

  return { events, isLoading, error, addEvent, updateEvent, removeEvent, refresh: fetch }
}
