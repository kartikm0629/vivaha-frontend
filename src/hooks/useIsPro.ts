'use client'
/**
 * useIsPro — single source of truth for pro plan check.
 * User.plan is typed as PlanTier so no unsafe cast needed.
 */
import { useAuth } from '@/hooks/useAuth'

export function useIsPro(): boolean {
  const { user } = useAuth()
  return user?.plan === 'pro'
}
