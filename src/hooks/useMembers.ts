'use client'
import { useState, useEffect, useCallback } from 'react'
import { memberService } from '@/services/member.service'
import type { WeddingMember, Invite, CreateInvitePayload } from '@/types/member.types'

export function useMembers(weddingId: string) {
  const [members, setMembers] = useState<WeddingMember[]>([])
  const [invites, setInvites] = useState<Invite[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try {
      const [m, i] = await Promise.all([
        memberService.getAll(weddingId),
        memberService.getInvites(weddingId),
      ])
      setMembers(m)
      setInvites(i)
    } catch {
      setError('Failed to load members')
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const createInvite = async (payload: CreateInvitePayload) => {
    const invite = await memberService.createInvite(weddingId, payload)
    setInvites(prev => [...prev, invite])
    return invite
  }

  const removeMember = async (memberId: string) => {
    await memberService.remove(weddingId, memberId)
    setMembers(prev => prev.filter(m => m.id !== memberId))
  }

  return { members, invites, isLoading, error, createInvite, removeMember, refresh: fetch }
}
