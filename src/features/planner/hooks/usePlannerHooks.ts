'use client'
import { useState, useEffect, useCallback } from 'react'
import { plannerService } from '../services/planner.service'
import type { PlannerAnalytics, PlannerClient, PlannerTeamMember } from '../types/planner.types'

export function usePlannerAnalytics() {
  const [analytics, setAnalytics] = useState<PlannerAnalytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    plannerService.getAnalytics()
      .then(setAnalytics)
      .catch(() => setAnalytics(null))
      .finally(() => setIsLoading(false))
  }, [])

  return { analytics, isLoading }
}

export function usePlannerClients() {
  const [clients, setClients] = useState<PlannerClient[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetch = useCallback(async () => {
    setIsLoading(true)
    try { const data = await plannerService.getClients(); setClients(data) }
    catch { setClients([]) }
    finally { setIsLoading(false) }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const addClient = async (payload: Omit<PlannerClient, 'id' | 'createdAt'>) => {
    const c = await plannerService.createClient(payload)
    setClients(prev => [...prev, c])
    return c
  }

  const updateClient = async (id: string, payload: Partial<PlannerClient>) => {
    const c = await plannerService.updateClient(id, payload)
    setClients(prev => prev.map(x => x.id === id ? c : x))
    return c
  }

  const removeClient = async (id: string) => {
    await plannerService.deleteClient(id)
    setClients(prev => prev.filter(x => x.id !== id))
  }

  return { clients, isLoading, addClient, updateClient, removeClient, refresh: fetch }
}

export function usePlannerTeam() {
  const [team, setTeam] = useState<PlannerTeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetch = useCallback(async () => {
    setIsLoading(true)
    try { const data = await plannerService.getTeam(); setTeam(data) }
    catch { setTeam([]) }
    finally { setIsLoading(false) }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const inviteMember = async (email: string, role: PlannerTeamMember['role']) => {
    const m = await plannerService.inviteTeamMember(email, role)
    setTeam(prev => [...prev, m])
    return m
  }

  const removeMember = async (id: string) => {
    await plannerService.removeTeamMember(id)
    setTeam(prev => prev.filter(m => m.id !== id))
  }

  return { team, isLoading, inviteMember, removeMember, refresh: fetch }
}
