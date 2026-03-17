'use client'
import { useState, useEffect, useCallback } from 'react'
import { vendorService } from '../services/vendor.service'
import type { Vendor, CreateVendorPayload } from '../types/vendor.types'

export function useVendors(weddingId: string) {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try { const data = await vendorService.getAll(weddingId); setVendors(data) }
    catch { setError('Failed to load vendors') }
    finally { setIsLoading(false) }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const addVendor = async (payload: CreateVendorPayload) => {
    const v = await vendorService.create(weddingId, payload)
    setVendors(prev => [...prev, v]); return v
  }
  const updateVendor = async (id: string, payload: Partial<CreateVendorPayload>) => {
    const v = await vendorService.update(weddingId, id, payload)
    setVendors(prev => prev.map(x => x.id === id ? v : x)); return v
  }
  const removeVendor = async (id: string) => {
    await vendorService.delete(weddingId, id)
    setVendors(prev => prev.filter(x => x.id !== id))
  }

  return { vendors, isLoading, error, addVendor, updateVendor, removeVendor, refresh: fetch }
}
