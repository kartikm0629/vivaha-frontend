'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Mail, Lock, Eye, EyeOff, LogOut, Shield, ChevronRight, Check } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { SectionLabel } from '@/components/ui/section-label'
import { useThemeContext } from '@/context/ThemeContext'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { ArrowLeft, Sun, Moon } from 'lucide-react'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const { updateName, changePassword, isSavingName, isSavingPassword } = useProfile()
  const router = useRouter()
  const { theme, toggleTheme } = useThemeContext()
  const dark = theme === 'dark'

  const [nameForm, setNameForm] = useState({ name: user?.name ?? '' })
  const [pwForm, setPwForm]     = useState({ current: '', next: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext]       = useState(false)
  const [nameSaved, setNameSaved]     = useState(false)

  const initials = user?.name
    ? user.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  const handleSaveName = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!nameForm.name.trim()) { toast.error('Name cannot be empty'); return }
    try {
      await updateName(nameForm.name)
      setNameSaved(true)
      toast.success('Name updated')
      setTimeout(() => setNameSaved(false), 2500)
    } catch {
      toast.error('Could not update name')
    }
  }

  const handleChangePassword = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!pwForm.current) { toast.error('Enter your current password'); return }
    if (pwForm.next.length < 8) { toast.error('New password must be at least 8 characters'); return }
    if (pwForm.next !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    try {
      await changePassword(pwForm.current, pwForm.next)
      toast.success('Password changed')
      setPwForm({ current: '', next: '', confirm: '' })
    } catch {
      toast.error('Could not change password. Check your current password.')
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  return (
    <div className="min-h-screen animate-slide-up" style={{ background: 'var(--bg-primary)' }}>
      {/* Jali background */}
      <div className="fixed inset-0 opacity-[0.025] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />

      <div className="relative z-10 max-w-xl mx-auto px-4 py-8">
        {/* Back */}
        <Link href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:text-[var(--accent-primary)]"
          style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
        </Link>

        {/* Brand */}
        <div className="flex items-center gap-2.5 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Vivaha
          </span>
        </div>

        {/* Avatar + Name hero */}
        <div className="flex items-center gap-4 rounded-2xl border p-5 mb-6"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <div className="flex items-center justify-center rounded-full font-semibold text-xl flex-shrink-0"
            style={{ width: 60, height: 60, background: 'var(--accent-primary)', color: '#fff', fontFamily: 'var(--font-heading)' }}>
            {initials}
          </div>
          <div className="min-w-0">
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              {user?.name}
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {user?.email}
            </p>
          </div>
        </div>

        <div className="space-y-5">

          {/* ── Display name ── */}
          <section className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <SectionLabel>Display name</SectionLabel>
            <form onSubmit={handleSaveName} noValidate className="mt-3">
              <Input
                label="Full name"
                value={nameForm.name}
                onChange={e => setNameForm({ name: e.target.value })}
                leftAddon={<User className="h-4 w-4" />}
                placeholder="Your name"
                required
              />
              <div className="flex justify-end mt-3">
                <Button type="submit" isLoading={isSavingName} size="sm"
                  variant={nameSaved ? 'secondary' : 'primary'}>
                  {nameSaved ? <><Check className="h-3.5 w-3.5" />Saved</> : 'Save name'}
                </Button>
              </div>
            </form>
          </section>

          {/* ── Change password ── */}
          <section className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <SectionLabel>Password</SectionLabel>
            <form onSubmit={handleChangePassword} noValidate className="mt-3 space-y-3">
              <div className="relative">
                <Input
                  label="Current password"
                  type={showCurrent ? 'text' : 'password'}
                  value={pwForm.current}
                  onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))}
                  leftAddon={<Lock className="h-4 w-4" />}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowCurrent(s => !s)}
                  className="absolute right-3 flex items-center justify-center rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
                  style={{ top: 34, minWidth: 32, minHeight: 32, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
                  aria-label={showCurrent ? 'Hide' : 'Show'}>
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="relative">
                <Input
                  label="New password"
                  type={showNext ? 'text' : 'password'}
                  value={pwForm.next}
                  onChange={e => setPwForm(p => ({ ...p, next: e.target.value }))}
                  leftAddon={<Lock className="h-4 w-4" />}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  hint="At least 8 characters"
                />
                <button type="button" onClick={() => setShowNext(s => !s)}
                  className="absolute right-3 flex items-center justify-center rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
                  style={{ top: 34, minWidth: 32, minHeight: 32, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
                  aria-label={showNext ? 'Hide' : 'Show'}>
                  {showNext ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <Input
                label="Confirm new password"
                type="password"
                value={pwForm.confirm}
                onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                leftAddon={<Lock className="h-4 w-4" />}
                placeholder="••••••••"
                autoComplete="new-password"
                error={pwForm.confirm && pwForm.next && pwForm.confirm !== pwForm.next ? 'Passwords do not match' : ''}
              />
              <div className="flex justify-end">
                <Button type="submit" isLoading={isSavingPassword} size="sm">Change password</Button>
              </div>
            </form>
          </section>

          {/* ── Appearance ── */}
          <section className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <SectionLabel>Appearance</SectionLabel>
            <div className="flex items-center justify-between mt-3">
              <div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {dark ? 'Dark mode' : 'Light mode'}
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {dark ? 'Coffee brown dark palette' : 'Peach blush light palette'}
                </p>
              </div>
              <button onClick={toggleTheme}
                className="flex items-center gap-2 rounded-xl px-3 py-2 border transition-colors hover:bg-[var(--bg-hover)]"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', cursor: 'pointer', background: 'var(--bg-muted)' }}>
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {dark ? 'Switch to light' : 'Switch to dark'}
              </button>
            </div>
          </section>

          {/* ── Upgrade plan ── */}
          <section className="rounded-2xl border p-5" style={{ background: 'color-mix(in srgb, var(--accent-primary) 5%, var(--bg-card))', borderColor: 'color-mix(in srgb, var(--accent-primary) 25%, transparent)' }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Free plan
                  </span>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Guests, tasks, budget, events and shagun included. Upgrade for vendors, templates, and calendar.
                </p>
              </div>
              <Link href="/upgrade"
                className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium flex-shrink-0 ml-4 transition-all hover:opacity-90"
                style={{ background: 'var(--accent-primary)', color: '#fff', textDecoration: 'none', fontFamily: 'var(--font-sans)' }}>
                Upgrade
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          {/* ── Sign out ── */}
          <section className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full rounded-xl px-4 py-3 transition-colors hover:bg-[var(--bg-hover)]"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--danger)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500 }}>
              <LogOut className="h-4 w-4" />
              Sign out of Vivaha
            </button>
          </section>

        </div>

        <p className="text-center mt-8 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
          Vivaha · © {new Date().getFullYear()} · <a href="mailto:support@vivaha.app" style={{ color: 'var(--accent-primary)' }}>support@vivaha.app</a>
        </p>
      </div>
    </div>
  )
}
