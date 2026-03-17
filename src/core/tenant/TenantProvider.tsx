'use client'
/**
 * TenantProvider — extracts weddingId from route params and exposes it
 * to all hooks via useTenant(). This enforces tenant-safe query keys:
 * ['guests', tenantId], ['tasks', tenantId] etc., preventing stale
 * data when switching between wedding workspaces.
 */
import { createContext, useContext, useEffect, useCallback, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

interface TenantContextValue {
  tenantId: string | null
  isReady: boolean
}

const TenantContext = createContext<TenantContextValue>({ tenantId: null, isReady: false })

export function TenantProvider({ children, weddingId }: { children: ReactNode; weddingId: string }) {
  return (
    <TenantContext.Provider value={{ tenantId: weddingId, isReady: !!weddingId }}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant(): TenantContextValue {
  return useContext(TenantContext)
}

/** Convenience: builds a tenant-scoped query key */
export function useTenantKey(resource: string): string[] {
  const { tenantId } = useTenant()
  return tenantId ? [resource, tenantId] : [resource]
}
