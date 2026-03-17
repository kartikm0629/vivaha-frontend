'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isDemoActive, getDemoRole, setDemoRole } from '@/lib/demo-mode'

export function DemoBanner() {
  const [active, setActive] = useState(false)
  const [role, setRole] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setActive(isDemoActive())
    setRole(getDemoRole())
  }, [])

  if (!active) return null

  const handleExit = () => {
    setDemoRole(null)
    setActive(false)
    router.push('/')
  }

  if (collapsed) {
    return (
      <div
        onClick={() => setCollapsed(false)}
        style={{
          position: 'fixed', top: 12, right: 16, zIndex: 40,
          width: 10, height: 10, borderRadius: '50%',
          background: 'var(--accent-primary)', cursor: 'pointer',
          boxShadow: '0 0 0 3px rgba(200,88,26,0.25)',
        }}
        aria-label="Expand demo mode banner"
        role="button"
      />
    )
  }

  return (
    <div
      style={{
        position: 'fixed', top: 10, right: 16, zIndex: 40,
        height: 28, borderRadius: 14,
        background: 'rgba(200,88,26,0.92)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '0 10px',
        boxShadow: '0 2px 8px rgba(200,88,26,0.3)',
      }}
    >
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', opacity: 0.8 }} />
      <span style={{
        fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
        letterSpacing: '0.05em', textTransform: 'uppercase', color: '#fff',
      }}>
        Demo
      </span>
      <button
        onClick={() => setCollapsed(true)}
        style={{
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: 'rgba(255,255,255,0.7)', fontSize: 12, lineHeight: 1,
          padding: '0 2px', display: 'flex', alignItems: 'center',
        }}
        aria-label="Collapse demo banner"
      >
        ×
      </button>
    </div>
  )
}
