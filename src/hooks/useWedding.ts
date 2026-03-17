'use client'
import { useContext } from 'react'
import { WeddingContext } from '@/context/WeddingContext'
import { useParams } from 'next/navigation'

// Re-export for backwards compat — WeddingContext.tsx is the canonical source
export function useWeddingContext() {
  const ctx = useContext(WeddingContext)
  if (!ctx) throw new Error('useWeddingContext must be used within WeddingProvider')
  return ctx
}

export function useWeddingId(): string {
  const params = useParams()
  return params?.weddingId as string ?? ''
}
