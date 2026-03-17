'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Calendar, BarChart3, Users, FileText,
  UserCog, Lock, X, ChevronRight, CheckSquare, Building2, BedDouble,
  MessageSquare, IndianRupee,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { useAuth } from '@/hooks/useAuth'
import { useIsPro } from '@/hooks/useIsPro'

interface PlannerNavItem {
  href: string
  label: string
  icon: React.ElementType
  pro?: boolean
}

// Top-level planner nav — business management
const PLANNER_TOP_NAV: PlannerNavItem[] = [
  { href: '/planner',           label: 'All Weddings', icon: LayoutDashboard },
  { href: '/planner/clients',   label: 'Clients',      icon: Users,    pro: true },
  { href: '/planner/calendar',  label: 'Calendar',     icon: Calendar, pro: true },
  { href: '/planner/analytics', label: 'Analytics',    icon: BarChart3, pro: true },
  { href: '/planner/team',      label: 'Team',         icon: UserCog,  pro: true },
  { href: '/planner/reports',   label: 'Reports',      icon: FileText, pro: true },
]

interface PlannerSidebarProps {
  /** If set, shows the per-wedding sub-navigation */
  weddingId?: string
  weddingName?: string
  inMobileDrawer?: boolean
  onClose?: () => void
}

function UserChip() {
  const { user } = useAuth()
  const isPro = useIsPro()
  if (!user) return null
  const initials = user.name.split(' ').map((p: string) => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <a
      href="/profile"
      className="flex items-center gap-2.5 rounded-xl px-2 py-2 w-full transition-colors hover:bg-[var(--bg-surface-hover)]"
      style={{ textDecoration: 'none' }}
    >
      <div
        className="flex items-center justify-center rounded-full text-xs font-semibold flex-shrink-0"
        style={{ width: 28, height: 28, background: 'var(--info)', color: '#fff', fontFamily: 'var(--font-sans)' }}
      >
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.2 }}>
            {user.name}
          </p>
          {isPro && (
            <span className="text-[9px] font-bold px-1 py-0.5 rounded"
              style={{ background: 'var(--info)', color: '#fff', letterSpacing: '0.04em' }}>
              PRO
            </span>
          )}
        </div>
        <p className="truncate" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.2 }}>
          Wedding Planner
        </p>
      </div>
    </a>
  )
}

export function PlannerSidebar({ weddingId, weddingName, inMobileDrawer, onClose }: PlannerSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const isPro = useIsPro()

  return (
    <aside
      className={cn('flex flex-col h-full overflow-y-auto')}
      style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-sidebar)',
        borderRight: inMobileDrawer ? 'none' : '1px solid var(--border)',
        position: 'relative',
      }}
      aria-label="Planner navigation"
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* Logo + planner badge */}
        <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <Link href="/planner" className="flex items-center gap-2.5 group" style={{ textDecoration: 'none' }}>
            <DiyaIcon size={18} className="group-hover:scale-110 transition-transform" style={{ color: 'var(--info)' }} />
            <div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, letterSpacing: '-0.01em', color: 'var(--text-primary)', lineHeight: 1 }}>
                Vivaha
              </span>
              <span className="block" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--info)', lineHeight: 1, marginTop: 1 }}>
                Planner
              </span>
            </div>
          </Link>

          {inMobileDrawer && onClose && (
            <button onClick={onClose}
              className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
              style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)', border: 'none', background: 'transparent', cursor: 'pointer' }}>
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* If inside a wedding, show back link + wedding name */}
        {weddingId && weddingName && (
          <div className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
            <Link
              href="/planner"
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-[var(--bg-hover)]"
              style={{ color: 'var(--text-muted)', textDecoration: 'none', fontFamily: 'var(--font-sans)' }}
            >
              <ChevronRight className="h-3 w-3 rotate-180" />
              All weddings
            </Link>
            <p className="px-2 mt-1 truncate" style={{ fontFamily: 'var(--font-heading)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {weddingName}
            </p>
          </div>
        )}

        {/* Main nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto" aria-label="Planner sections">

          {/* Business management section */}
          {!weddingId && (
            <div className="space-y-0.5">
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0 12px', marginBottom: '4px' }}>
                Business
              </p>
              {PLANNER_TOP_NAV.map(({ href, label, icon: Icon, pro }) => {
                const isActive = href === '/planner' ? pathname === '/planner' : pathname.startsWith(href)
                const locked = pro && !isPro

                // Locked items redirect to upgrade page — no silent navigation through gate
                if (locked) return (
                  <button
                    key={href}
                    onClick={() => router.push('/planner/upgrade')}
                    className={cn('flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-all w-full text-left',
                      'hover:bg-[var(--bg-surface-hover)]'
                    )}
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      color: 'var(--text-secondary)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      borderLeft: '2.5px solid transparent',
                    }}
                    aria-label={`${label} — Planner Pro feature`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                      <span style={{ opacity: 0.5 }}>{label}</span>
                    </div>
                    <Lock className="h-3 w-3 flex-shrink-0" style={{ color: 'var(--text-muted)', opacity: 0.6 }} />
                  </button>
                )

                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn('flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-all relative',
                      isActive ? 'bg-[var(--bg-hover)]' : 'hover:bg-[var(--bg-surface-hover)]'
                    )}
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: isActive ? 500 : 400,
                      color: isActive ? 'var(--info)' : 'var(--text-secondary)',
                      textDecoration: 'none',
                      borderLeft: isActive ? '2.5px solid var(--info)' : '2.5px solid transparent',
                    }}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" style={{ color: isActive ? 'var(--info)' : 'var(--text-muted)' }} />
                      {label}
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          {/* Per-wedding section — shown when inside a specific wedding */}
          {weddingId && (
            <>
              <div className="space-y-0.5 mb-4">
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0 12px', marginBottom: '4px' }}>
                  This wedding
                </p>
                {[
                  { href: '',            label: 'Overview',       icon: LayoutDashboard },
                  { href: 'guests',      label: 'Guests',         icon: Users           },
                  { href: 'events',      label: 'Events',         icon: Calendar        },
                  { href: 'tasks',       label: 'Tasks',          icon: CheckSquare     },
                  { href: 'budget',      label: 'Budget',         icon: BarChart3       },
                  { href: 'vendors',     label: 'Vendors',        icon: Building2, pro: true },
                  { href: 'templates',   label: 'WA Templates',   icon: MessageSquare  },
                  { href: 'income',      label: 'My earnings',    icon: IndianRupee, pro: true },
                  { href: 'accommodation', label: 'Accommodation',icon: BedDouble       },
                  { href: 'members',     label: 'Client Portal',  icon: UserCog, pro: true },
                  { href: 'activity',    label: 'Activity',       icon: FileText        },
                ].map(({ href, label, icon: Icon, pro }) => {
                  const base = `/planner/${weddingId}`
                  const fullHref = href ? `${base}/${href}` : base
                  const isActive = href === '' ? pathname === base : pathname.startsWith(`${base}/${href}`)
                  const locked = pro && !isPro

                  return (
                    <Link
                      key={href}
                      href={fullHref}
                      className={cn('flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-all',
                        isActive ? 'bg-[var(--bg-hover)]' : 'hover:bg-[var(--bg-surface-hover)]'
                      )}
                      style={{
                        fontFamily: 'var(--font-sans)', fontWeight: isActive ? 500 : 400,
                        color: isActive ? 'var(--info)' : 'var(--text-secondary)',
                        textDecoration: 'none',
                        borderLeft: isActive ? '2.5px solid var(--info)' : '2.5px solid transparent',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" style={{ color: isActive ? 'var(--info)' : 'var(--text-muted)' }} />
                        {label}
                      </div>
                      {locked && <Lock className="h-3 w-3 flex-shrink-0" style={{ color: 'var(--text-muted)', opacity: 0.6 }} />}
                    </Link>
                  )
                })}
              </div>

              {/* Back to planner hub */}
              <div className="pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                <Link href="/planner"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-[var(--bg-surface-hover)]"
                  style={{ color: 'var(--text-muted)', textDecoration: 'none', fontFamily: 'var(--font-sans)' }}>
                  <LayoutDashboard className="h-4 w-4" />
                  Planner hub
                </Link>
              </div>
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <UserChip />
          {!isPro && (
            <Link href="/planner/upgrade"
              className="flex items-center gap-1.5 mt-3 w-full rounded-xl px-3 py-2 text-xs font-semibold transition-all hover:opacity-90 justify-center"
              style={{ background: 'var(--info)', color: '#fff', textDecoration: 'none', fontFamily: 'var(--font-sans)' }}>
              Upgrade to Pro
            </Link>
          )}
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.02em', marginTop: 10, paddingLeft: 4 }}>
            © {new Date().getFullYear()} Vivaha
          </p>
        </div>
      </div>
    </aside>
  )
}
