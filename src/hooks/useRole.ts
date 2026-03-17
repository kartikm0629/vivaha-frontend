'use client'
/**
 * useRole — exposes the current user's role within a wedding workspace
 * and provides permission helpers for UI gating.
 *
 * Roles (ascending permission):
 *   helper < family < planner < couple < owner
 *
 * The backend enforces all permissions — this hook is purely for UI:
 *   - showing/hiding action buttons
 *   - choosing which navigation items to highlight
 *   - rendering role-appropriate empty states
 * Never use this hook as a security boundary.
 */
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types/auth.types'

const ROLE_HIERARCHY: Record<UserRole, number> = {
  helper:  1,
  family:  2,
  planner: 3,
  couple:  4,
  owner:   5,
}

function hasPermission(userRole: UserRole | undefined, required: UserRole): boolean {
  if (!userRole) return false
  return (ROLE_HIERARCHY[userRole] ?? 0) >= (ROLE_HIERARCHY[required] ?? 99)
}

export function useRole(weddingRole?: UserRole) {
  const { user } = useAuth()

  // weddingRole comes from the wedding membership — different from platform role
  // Fall back to a sensible default for UI purposes until the membership API is called
  const role: UserRole = weddingRole ?? 'couple'

  return {
    role,
    isOwner:   role === 'owner',
    isCouple:  role === 'couple' || role === 'owner',
    isPlanner: role === 'planner' || role === 'couple' || role === 'owner',
    isFamily:  hasPermission(role, 'family'),

    // Feature-level can-* helpers — mirrors backend permission layer
    canEditGuests:     hasPermission(role, 'family'),
    canEditBudget:     hasPermission(role, 'planner'),
    canEditEvents:     hasPermission(role, 'planner'),
    canEditTasks:      hasPermission(role, 'family'),
    canInviteMembers:  hasPermission(role, 'couple'),
    canManageVendors:  hasPermission(role, 'planner'),
    canViewActivity:   hasPermission(role, 'helper'),
    canEditSettings:   hasPermission(role, 'couple'),
    canDeleteWedding:  role === 'owner',
  }
}
