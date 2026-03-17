'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, Calendar, Wallet,
  CheckSquare, BedDouble, Gift, UserCog, Activity, X,
  Building2, Bell,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { useAuth } from '@/hooks/useAuth'

/* ── Nav groups give the sidebar structure and break the flat-list AI pattern ── */
const NAV_GROUPS = [
  {
    label: 'Planning',
    items: [
      { href: '',              label: 'Overview',       icon: LayoutDashboard },
      { href: 'events',        label: 'Events',         icon: Calendar        },
      { href: 'tasks',         label: 'Tasks',          icon: CheckSquare     },
      { href: 'budget',        label: 'Budget',         icon: Wallet          },
    ],
  },
  {
    label: 'People',
    items: [
      { href: 'guests',        label: 'Guests',         icon: Users           },
      { href: 'accommodation', label: 'Accommodation',  icon: BedDouble       },
      { href: 'shagun',        label: 'Shagun',         icon: Gift            },
      { href: 'members',       label: 'Members',        icon: UserCog         },
    ],
  },
  {
    label: 'Vendors & Tools',
    items: [
      { href: 'vendors',     label: 'Vendors',     icon: Building2 },
    ],
  },
  {
    label: 'More',
    items: [
      { href: 'activity',    label: 'Activity',    icon: Activity       },
    ],
  },
]


function UserChip() {
  const { user } = useAuth()
  if (!user) return null
  const initials = user.name.split(' ').map((p: string) => p[0]).slice(0, 2).join('').toUpperCase()
  return (
    <a
      href="/profile"
      className="flex items-center gap-2.5 rounded-xl px-2 py-2 w-full transition-colors hover:bg-[var(--bg-surface-hover)]"
      style={{ textDecoration: 'none' }}
      aria-label="Your profile"
    >
      <div
        className="flex items-center justify-center rounded-full text-xs font-semibold flex-shrink-0"
        style={{ width: 28, height: 28, background: 'var(--accent-primary)', color: '#fff', fontFamily: 'var(--font-sans)' }}
        aria-hidden="true"
      >
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.2 }}>
          {user.name}
        </p>
        <p className="truncate" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.2 }}>
          {user.email}
        </p>
      </div>
    </a>
  )
}

interface SidebarProps {
  weddingId: string
  inMobileDrawer?: boolean
  onClose?: () => void
}

export function Sidebar({ weddingId, inMobileDrawer, onClose }: SidebarProps) {
  const pathname = usePathname()
  const base = `/dashboard/${weddingId}`

  return (
    <aside
      className={cn('flex flex-col h-full overflow-y-auto')}
      style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-sidebar)',
        borderRight: inMobileDrawer ? 'none' : '1px solid var(--border)',
        /* Jali pattern at 2.5% — carries the brand texture from landing into the product */
        backgroundImage: 'var(--jali-pattern)',
        backgroundSize: '60px 60px',
        backgroundBlendMode: 'normal',
        position: 'relative',
      }}
      aria-label="Sidebar navigation"
    >
      {/* Sidebar bg overlay so jali stays subtle */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'var(--bg-sidebar)',
          opacity: 0.975,
          zIndex: 0,
        }}
      />

      {/* All content above the overlay */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* Logo / brand */}
        <div
          className="flex h-16 shrink-0 items-center justify-between px-5 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <Link href="/dashboard" className="flex items-center gap-2.5 group" aria-label="Vivaha home" style={{ textDecoration: 'none' }}>
            <DiyaIcon
              size={18}
              className="group-hover:scale-110 transition-transform"
              style={{ color: 'var(--accent-primary)' }}
            />
            <span
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.15rem',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                color: 'var(--text-primary)',
                lineHeight: 1,
              }}
            >
              Vivaha
            </span>
          </Link>

          {inMobileDrawer && onClose && (
            <button
              onClick={onClose}
              className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
              style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)', border: 'none', background: 'transparent', cursor: 'pointer' }}
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Nav groups */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto" aria-label="Dashboard sections">
          {NAV_GROUPS.map((group, gi) => {
            const hasActiveItem = group.items.some(({ href }) => {
              const fullHref = href ? `${base}/${href}` : base
              return href === '' ? pathname === base : pathname.startsWith(`${base}/${href}`)
            })

            return (
              <div key={group.label} className={gi > 0 ? 'mt-4 pt-4' : ''} style={gi > 0 ? { borderTop: '1px solid var(--border)' } : {}}>
                {/* Group label */}
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    padding: '0 12px',
                    marginBottom: '4px',
                  }}
                >
                  {group.label}
                </p>

                <div className="space-y-0.5">
                  {group.items.map(({ href, label, icon: Icon }) => {
                    const fullHref = href ? `${base}/${href}` : base
                    const isActive = href === ''
                      ? pathname === base
                      : pathname.startsWith(`${base}/${href}`)

                    return (
                      <Link
                        key={href}
                        href={fullHref}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all relative',
                          isActive
                            ? 'bg-[var(--bg-hover)]'
                            : 'hover:bg-[var(--bg-surface-hover)]',
                        )}
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontWeight: isActive ? 500 : 400,
                          color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          textDecoration: 'none',
                          /* Left-pill active indicator — not a right-bar */
                          borderLeft: isActive ? '2.5px solid var(--accent-primary)' : '2.5px solid transparent',
                        }}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon
                          className="h-4 w-4 shrink-0"
                          style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                          aria-hidden="true"
                        />
                        {label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* Footer — user chip + copyright */}
        <div className="px-3 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <UserChip />
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.02em', marginTop: 10, paddingLeft: 4 }}>
            © {new Date().getFullYear()} Vivaha
          </p>
        </div>
      </div>
    </aside>
  )
}
