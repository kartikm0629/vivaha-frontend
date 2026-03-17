'use client'
import { useState, useEffect, useRef } from 'react'
import { Sidebar } from './sidebar'
import { Navbar } from './navbar'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard, Users, Calendar, Wallet, CheckSquare,
  BedDouble, Gift, UserCog, Activity, Search, X,
  Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { CommandPalette } from '@/components/ui/command-palette'
import { ModalProvider, useModalContext } from '@/context/ModalContext'

const BOTTOM_NAV = [
  { href: '',       label: 'Home',   icon: LayoutDashboard },
  { href: 'guests', label: 'Guests', icon: Users           },
  { href: 'budget', label: 'Budget', icon: Wallet          },
  { href: 'tasks',  label: 'Tasks',  icon: CheckSquare     },
  { href: 'events', label: 'Events', icon: Calendar        },
]

// Sections only reachable via "More" sheet
const MORE_NAV = [
  { href: 'accommodation', label: 'Accommodation', icon: BedDouble       },
  { href: 'shagun',        label: 'Shagun',         icon: Gift            },
  { href: 'members',       label: 'Members',        icon: UserCog         },
  { href: 'vendors',       label: 'Vendors',        icon: Building2       },
  { href: 'activity',      label: 'Activity',       icon: Activity        },
]

interface DashboardLayoutProps {
  children: React.ReactNode
  weddingId: string
  title?: string
}


function ModalBridge({ weddingId, paletteOpen, onPaletteClose }: { weddingId: string; paletteOpen: boolean; onPaletteClose: () => void }) {
  const { open } = useModalContext()
  return (
    <CommandPalette
      weddingId={weddingId}
      isOpen={paletteOpen}
      onClose={onPaletteClose}
      onOpenModal={open}
    />
  )
}

export function DashboardLayout({ children, weddingId }: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen]   = useState(false)
  const [moreOpen, setMoreOpen]       = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const scrollLockedRef = useRef(false)
  const pathname  = usePathname()
  const base      = `/dashboard/${weddingId}`

  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [user, authLoading, router])

  useEffect(() => { setMobileOpen(false); setMoreOpen(false) }, [pathname])

  // Escape closes mobile drawer / "More" sheet
  useEffect(() => {
    if (!mobileOpen && !moreOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (moreOpen) setMoreOpen(false)
      else setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen, moreOpen])

  // Cmd+K shortcut
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen(p => !p)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])

  useEffect(() => {
    const body = document.body
    const lock = () => {
      const current = Number(body.dataset.scrollLockCount ?? '0')
      body.dataset.scrollLockCount = String(current + 1)
      body.style.overflow = 'hidden'
    }
    const unlock = () => {
      const current = Number(body.dataset.scrollLockCount ?? '0')
      const next = Math.max(current - 1, 0)
      if (next === 0) {
        delete body.dataset.scrollLockCount
        body.style.overflow = ''
        return
      }
      body.dataset.scrollLockCount = String(next)
    }

    const shouldLock = mobileOpen || moreOpen
    if (shouldLock && !scrollLockedRef.current) {
      lock()
      scrollLockedRef.current = true
    }
    if (!shouldLock && scrollLockedRef.current) {
      unlock()
      scrollLockedRef.current = false
    }
    return () => {
      if (scrollLockedRef.current) {
        unlock()
        scrollLockedRef.current = false
      }
    }
  }, [mobileOpen, moreOpen])

  // Active detection
  const activeNav = BOTTOM_NAV.findIndex(item =>
    item.href === '' ? pathname === base : pathname.startsWith(`${base}/${item.href}`)
  )
  const activeMore = MORE_NAV.some(item => pathname.startsWith(`${base}/${item.href}`))

  const totalTabs = BOTTOM_NAV.length + 1 // +1 for "More"
  const pillLeft  = activeNav >= 0 && !activeMore
    ? `calc(${(activeNav / totalTabs) * 100}% + ${100 / totalTabs / 2}% - 16px)`
    : activeMore
    ? `calc(${(BOTTOM_NAV.length / totalTabs) * 100}% + ${100 / totalTabs / 2}% - 16px)`
    : '0'

  return (
    <ModalProvider>
    <div className="flex h-screen overflow-hidden" style={{ background: "transparent" }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full shrink-0" style={{ minWidth: "var(--sidebar-width)" }}>
        <Sidebar weddingId={weddingId} />
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full animate-slide-left">
            <Sidebar weddingId={weddingId} inMobileDrawer />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setMobileOpen(true)} onSearchClick={() => setPaletteOpen(true)} />
        <main id="main-content" className="flex-1 overflow-y-auto pb-[var(--bottom-nav-offset)] md:pb-0 focus:outline-none" tabIndex={-1} style={{ background: "var(--bg-primary)" }}>
          {children}
        </main>

        {/* Mobile bottom nav — 5 primary + "More" tab */}
        <nav
          aria-label="Main navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex h-[var(--bottom-nav-height)] border-t border-[var(--border)]"
          style={{ background: 'var(--bg-card)', backdropFilter: 'blur(12px)', paddingBottom: 'var(--safe-area-bottom)' }}
        >
          {/* Sliding active pill */}
          <div className="bottom-nav-pill" style={{ left: pillLeft }} aria-hidden="true" />

          {BOTTOM_NAV.map((item) => {
            const href     = item.href ? `${base}/${item.href}` : base
            const isActive = item.href === '' ? pathname === base : pathname.startsWith(`${base}/${item.href}`)
            const Icon     = item.icon
            return (
              <Link
                key={item.href}
                href={href}
                className="flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[44px] transition-all"
                style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className={cn('h-5 w-5 transition-transform duration-200', isActive && 'scale-110')} aria-hidden="true" />
                <span className={cn('text-[10px] transition-all duration-200', isActive ? 'font-semibold' : 'font-medium')} style={{ fontFamily: 'var(--font-sans)' }}>
                  {item.label}
                </span>
              </Link>
            )
          })}

          {/* "More" tab — opens bottom sheet with remaining sections */}
          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[44px] transition-all"
            style={{ color: activeMore ? 'var(--accent-primary)' : 'var(--text-muted)' }}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
          >
            <svg viewBox="0 0 16 16" className={cn('h-5 w-5 transition-transform duration-200', activeMore && 'scale-110')} fill="currentColor" aria-hidden="true">
              <rect x="1" y="1" width="6" height="6" rx="1.5" />
              <rect x="9" y="1" width="6" height="6" rx="1.5" />
              <rect x="1" y="9" width="6" height="6" rx="1.5" />
              <rect x="9" y="9" width="6" height="6" rx="1.5" />
            </svg>
            <span className={cn('text-[10px]', activeMore ? 'font-semibold' : 'font-medium')} style={{ fontFamily: 'var(--font-sans)' }}>
              More
            </span>
          </button>
        </nav>
      </div>

      {/* "More" bottom sheet — surfaces Accommodation, Shagun, Members, Activity */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="More sections">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setMoreOpen(false)}
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-0 right-0 rounded-t-2xl animate-slide-up overflow-hidden"
            style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}
          >
            {/* Drag handle */}
            <div className="modal-drag-handle mt-3 mb-2" aria-hidden="true" />

            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3">
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                More tools
              </span>
              <button
                onClick={() => setMoreOpen(false)}
                className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
                style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Links grid */}
            <div className="grid grid-cols-2 gap-3 px-4 pb-8">
              {MORE_NAV.map(({ href, label, icon: Icon }) => {
                const fullHref = `${base}/${href}`
                const isActive = pathname.startsWith(fullHref)
                return (
                  <Link
                    key={href}
                    href={fullHref}
                    className="flex items-center gap-3 rounded-2xl border p-4 transition-all active:scale-95"
                    style={{
                      background: isActive ? 'var(--accent-muted)' : 'var(--bg-muted)',
                      borderColor: isActive ? 'var(--accent-primary)' : 'var(--border)',
                    }}
                  >
                    <div
                      className="flex items-center justify-center rounded-xl"
                      style={{ width: 38, height: 38, background: 'var(--bg-card)' }}
                    >
                      <Icon className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                    </div>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                      {label}
                    </span>
                  </Link>
                )
              })}
            </div>

            {/* Search shortcut */}
            <button
              onClick={() => { setMoreOpen(false); setPaletteOpen(true) }}
              className="w-full flex items-center gap-3 px-4 py-3 border-t transition-colors hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)' }}
            >
              <Search className="h-4 w-4" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Search everything
                {typeof window !== 'undefined' && !('ontouchstart' in window) && (
                  <span style={{ marginLeft: 6, fontSize: '0.75rem', opacity: 0.6 }}>⌘K</span>
                )}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Screen reader live region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only" id="vivaha-announcer" />

      {/* Cmd+K Command Palette */}
      <ModalBridge weddingId={weddingId} paletteOpen={paletteOpen} onPaletteClose={() => setPaletteOpen(false)} />
    </div>
    </ModalProvider>
  )
}
