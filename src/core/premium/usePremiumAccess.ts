'use client'
import { useAuth } from '@/hooks/useAuth'
import { useIsPro } from '@/hooks/useIsPro'

export type PremiumFeature =
  | 'vendors'
  | 'notifications'
  | 'vendor_shortlist'
  | 'vendor_compare'
  | 'planning_session'
  | 'voice_notes'
  | 'budget_split'
  | 'event_share_page'
  | 'coordinator_role'

const ALWAYS_FREE: PremiumFeature[] = []

export function usePremiumAccess(feature: PremiumFeature): { hasAccess: boolean; plan: string } {
  const { user } = useAuth()
  const isPro = useIsPro()
  const plan = user?.plan ?? 'free'
  if (ALWAYS_FREE.includes(feature)) return { hasAccess: true, plan }
  return { hasAccess: isPro, plan }
}
