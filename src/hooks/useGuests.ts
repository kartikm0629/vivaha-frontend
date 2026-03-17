'use client'
import { useState, useEffect, useCallback } from 'react'
import { guestService } from '@/services/guest.service'
import type { Guest, CreateGuestPayload, UpdateGuestPayload } from '@/types/guest.types'

export function useGuests(weddingId: string) {
  const [guests, setGuests] = useState<Guest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await guestService.getAll(weddingId)
      setGuests(data)
    } catch {
      setError('Failed to load guests')
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const addGuest = async (payload: CreateGuestPayload) => {
    const guest = await guestService.create(weddingId, payload)
    setGuests(prev => [...prev, guest])
    return guest
  }

  const updateGuest = async (id: string, payload: UpdateGuestPayload) => {
    const updated = await guestService.update(weddingId, id, payload)
    setGuests(prev => prev.map(g => g.id === id ? updated : g))
    return updated
  }

  const removeGuest = async (id: string) => {
    await guestService.delete(weddingId, id)
    setGuests(prev => prev.filter(g => g.id !== id))
  }

  return { guests, isLoading, error, addGuest, updateGuest, removeGuest, refresh: fetch }
}
