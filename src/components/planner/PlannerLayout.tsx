'use client'
import { useState, useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, Search, Sun, Moon, LogOut, MoreHorizontal, Lock,
  LayoutDashboard, Calendar, BarChart3, Users, FileText, UserCog, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { useIsPro } from '@/hooks/useIsPro'
import { useThemeContext } from '@/context/ThemeContext'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { PlannerSidebar } from '@/components/planner/PlannerSidebar'
import { NotificationsBell } from '@/features/notifications/components/NotificationsBell'
import Link from 'next/link'

const BOTTOM_NAV = [
  { href: '/planner',           label: 'Weddings', icon: LayoutDashboard, pro: false },
  { href: '/planner/clients',   label: 'Clients',  icon: Users,           pro: true  },
  { href: '/planner/analytics', label: 'Analytics',icon: BarChart3,       pro: true  },
  { href: '/planner/team',      label: 'Team',     icon: UserCog,         pro: true  },
]

const MORE_NAV = [
  { href: '/planner/calendar', label: 'Calendar', icon: Calendar },
  { href: '/planner/reports',  label: 'Reports',  icon: FileText },
]

interface Props {
  children: React.ReactNode
  weddingId?: string
  weddingName?: string
}

export function PlannerLayout({ children, weddingId, weddingName }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const isPro = useIsPro()
  const { theme, toggleTheme } = useThemeContext()
  const router = useRouter()
  const dark = theme === 'dark'
  const scrollLockedRef = useRef(false)

  useEffect(() => {
    if (!user) { router.replace('/login'); return }
    // Couple users don't belong here
    if ((user as { accountType?: string })?.accountType === 'couple') {
      router.replace('/dashboard')
    }
  }, [user, router])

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

  const activeNav = BOTTOM_NAV.findIndex(item =>
    item.href === '/planner' ? pathname === '/planner' : pathname.startsWith(item.href)
  )
  const activeMore = MORE_NAV.some(item => pathname.startsWith(item.href))
  const totalTabs = BOTTOM_NAV.length + 1
  const pillLeft = activeNav >= 0 && !activeMore
    ? `calc(${(activeNav / totalTabs) * 100}% + ${100 / totalTabs / 2}% - 16px)`
    : activeMore
    ? `calc(${(BOTTOM_NAV.length / totalTabs) * 100}% + ${100 / totalTabs / 2}% - 16px)`
    : '0'

  const initials = user?.name?.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase() ?? '?'

  return (
    <div className="flex h-screen overflow-hidden" data-planner="true" style={{ background: "transparent" }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full shrink-0" style={{ minWidth: 'var(--sidebar-width)' }}>
        <PlannerSidebar weddingId={weddingId} weddingName={weddingName} />
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full animate-slide-left">
            <PlannerSidebar weddingId={weddingId} weddingName={weddingName} inMobileDrawer onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Navbar — styled in planner blue instead of accent-primary */}
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 md:px-6"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)' }}
        >
          <div className="flex items-center gap-3">
            <button className="md:hidden rounded-xl flex items-center justify-center hover:bg-[var(--bg-hover)]"
              style={{ minHeight: 44, minWidth: 44 }} onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} />
            </button>
            {/* Planner badge in header */}
            <div className="hidden sm:flex items-center gap-2">
              <DiyaIcon size={16} style={{ color: 'var(--info)' }} />
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {weddingName ?? 'Planner workspace'}
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                style={{ background: 'color-mix(in srgb, var(--info) 15%, transparent)', color: 'var(--info)', letterSpacing: '0.06em' }}>
                PLANNER
              </span>
            </div>
          </div>

          <div className="flex items-center gap-0.5">
            {/* Notifications — only show for specific wedding */}
            {weddingId && <NotificationsBell weddingId={weddingId} />}

            <button onClick={toggleTheme} className="rounded-xl flex items-center justify-center hover:bg-[var(--bg-hover)]"
              style={{ minHeight: 44, minWidth: 44, color: 'var(--text-secondary)' }} aria-label={dark ? 'Light mode' : 'Dark mode'}>
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user && (
              <div className="flex items-center gap-2 ml-1 pl-2.5 border-l" style={{ borderColor: 'var(--border)' }}>
                <Link href="/profile"
                  className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold hover:opacity-80 transition-opacity"
                  style={{ background: 'var(--info)', color: '#fff', fontFamily: 'var(--font-sans)', textDecoration: 'none' }}
                  title="Your profile">
                  {initials}
                </Link>
                <span className="hidden md:block text-sm font-medium truncate max-w-[120px]"
                  style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>
                  {user.name}
                </span>
                <button onClick={async () => { await logout(); router.push('/login') }}
                  className="rounded-xl flex items-center justify-center hover:bg-[var(--bg-hover)]"
                  style={{ minHeight: 44, minWidth: 44, color: 'var(--text-secondary)', border: 'none', background: 'transparent', cursor: 'pointer' }}
                  aria-label="Sign out">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 overflow-y-auto pb-[var(--bottom-nav-offset)] md:pb-0 focus:outline-none" tabIndex={-1} style={{ background: "var(--bg-primary)" }}>
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav aria-label="Planner navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex h-[var(--bottom-nav-height)] border-t"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)', paddingBottom: 'var(--safe-area-bottom)' }}>
          <div className="bottom-nav-pill" style={{ left: pillLeft, background: 'var(--info)' }} aria-hidden="true" />

          {BOTTOM_NAV.map(item => {
            const isActive = item.href === '/planner' ? pathname === '/planner' : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href}
                className="flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[44px] transition-all relative"
                style={{ color: isActive ? 'var(--info)' : 'var(--text-muted)' }}
                aria-current={isActive ? 'page' : undefined}>
                <div className="relative">
                  <Icon className={cn('h-5 w-5 transition-transform duration-200', isActive && 'scale-110')} />
                  {item.pro && !isPro && (
                    <div className="absolute -top-0.5 -right-1 rounded-full flex items-center justify-center"
                      style={{ width: 10, height: 10, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <Lock style={{ width: 5, height: 5, color: 'var(--text-muted)' }} />
                    </div>
                  )}
                </div>
                <span className={cn('text-[10px]', isActive ? 'font-semibold' : 'font-medium')} style={{ fontFamily: 'var(--font-sans)' }}>
                  {item.label}
                </span>
              </Link>
            )
          })}

          <button onClick={() => setMoreOpen(true)}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[44px]"
            style={{ color: activeMore ? 'var(--info)' : 'var(--text-muted)', border: 'none', background: 'transparent', cursor: 'pointer' }}>
            <MoreHorizontal className={cn('h-5 w-5', activeMore && 'scale-110')} />
            <span className={cn('text-[10px]', activeMore ? 'font-semibold' : 'font-medium')} style={{ fontFamily: 'var(--font-sans)' }}>More</span>
          </button>
        </nav>
      </div>

      {/* More sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMoreOpen(false)} />
          <div className="relative z-10 rounded-t-3xl p-4 pb-8 animate-slide-up" style={{ background: 'var(--bg-card)' }}>
            <div className="w-10 h-1 rounded-full mx-auto mb-4" style={{ background: 'var(--border-strong)' }} />
            <div className="grid grid-cols-3 gap-2">
              {MORE_NAV.map(({ href, label, icon: Icon }) => {
                const isActive = pathname.startsWith(href)
                return (
                  <Link key={href} href={href}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all"
                    style={{ background: isActive ? 'color-mix(in srgb, var(--info) 10%, transparent)' : 'var(--bg-muted)', textDecoration: 'none' }}>
                    <Icon className="h-5 w-5" style={{ color: isActive ? 'var(--info)' : 'var(--text-muted)' }} />
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: isActive ? 'var(--info)' : 'var(--text-secondary)', fontWeight: 500 }}>
                      {label}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
