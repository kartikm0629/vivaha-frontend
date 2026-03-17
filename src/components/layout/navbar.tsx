'use client'
import { useState, useEffect } from 'react'
import { Sun, Moon, LogOut, Menu, ChevronDown, Command, Search } from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useThemeContext } from '@/context/ThemeContext'
import { useWeddingContext } from '@/context/WeddingContext'
import { NotificationsBell } from '@/features/notifications/components/NotificationsBell'
import Link from 'next/link'

interface NavbarProps {
  onMenuClick?: () => void
  onSearchClick?: () => void
}

export function Navbar({ onMenuClick, onSearchClick }: NavbarProps) {
  const { user, logout } = useAuth()
  const router = useRouter()
  const { theme, toggleTheme } = useThemeContext()
  const { wedding } = useWeddingContext()
  const dark = theme === 'dark'

  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex items-center justify-between',
        'border-b px-4 md:px-6 transition-colors duration-200',
      )}
      style={{
        background: 'var(--bg-card)',
        borderColor: 'var(--border)',
        height: scrolled ? 48 : 64,
        transition: 'height 200ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Left: hamburger + wedding name */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          className="md:hidden rounded-xl flex items-center justify-center hover:bg-[var(--bg-hover)] transition-colors"
          style={{ minHeight: 44, minWidth: 44 }}
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
        >
          <Menu className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
        </button>

        {wedding && (
          <div className="hidden sm:flex items-center gap-1.5 min-w-0">
            <span
              className="truncate max-w-[200px] md:max-w-[280px]"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1rem',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                color: 'var(--text-primary)',
              }}
            >
              {wedding.name}
            </span>
            <Link
              href="/dashboard"
              className="flex-shrink-0 text-xs px-1.5 py-0.5 rounded-md transition-colors hover:bg-[var(--bg-hover)]"
              style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}
              aria-label="Switch wedding"
              title="Switch wedding"
            >
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-0.5">

        {/* Search — mobile icon, desktop pill */}
        <button
          onClick={onSearchClick}
          className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors sm:hidden"
          style={{ minHeight: 44, minWidth: 44, color: 'var(--text-secondary)' }}
          aria-label="Search (⌘K)"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Cmd+K pill — desktop only */}
        <button
          onClick={onSearchClick}
          className="hidden sm:flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 mr-1 transition-colors hover:bg-[var(--bg-hover)]"
          style={{ border: '1px solid var(--border)', background: 'var(--bg-muted)' }}
          aria-label="Open command palette (⌘K)"
          title="⌘K"
        >
          <Command className="h-3 w-3" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--text-muted)' }}>⌘K</span>
        </button>

        {/* Notifications bell */}
        {wedding && <NotificationsBell weddingId={wedding.id} />}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-xl flex items-center justify-center hover:bg-[var(--bg-hover)] transition-colors"
          style={{ minHeight: 44, minWidth: 44, color: 'var(--text-secondary)' }}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark
            ? <Sun className="h-4 w-4" aria-hidden="true" />
            : <Moon className="h-4 w-4" aria-hidden="true" />}
        </button>

        {/* User + logout */}
        {user && (
          <div className="flex items-center gap-2 ml-1 pl-2.5 border-l" style={{ borderColor: 'var(--border)' }}>
            <Link
              href="/profile"
              className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 hover:opacity-80 transition-opacity"
              style={{ background: 'var(--accent-primary)', color: 'white', fontFamily: 'var(--font-sans)', textDecoration: 'none' }}
              title="Your profile"
              aria-label="Go to profile"
            >
              {initials}
            </Link>
            <span className="sr-only">{user.name}</span>
            <span
              className="hidden md:block text-sm font-medium truncate max-w-[120px]"
              style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
              aria-hidden="true"
            >
              {user.name}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-xl flex items-center justify-center hover:bg-[var(--bg-hover)] transition-colors"
              style={{ minHeight: 44, minWidth: 44, color: 'var(--text-secondary)' }}
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
