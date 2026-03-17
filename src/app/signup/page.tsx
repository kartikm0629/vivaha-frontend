'use client'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { Input } from '@/components/ui/input'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { authService } from '@/services/auth.service'
import { AuthMandala } from '@/components/auth/AuthMandala'
import { daysUntil } from '@/lib/utils'

/* ─────────────────────────────────────────────────────────────
   SignupForm — unchanged validation + auth logic.
   Added: showRoleToggle prop, initialRole prop
───────────────────────────────────────────────────────────── */
function SignupForm({ initialRole = 'couple', showRoleToggle = true }: { initialRole?: 'couple' | 'planner'; showRoleToggle?: boolean }) {
  const router = useRouter()
  const [role, setRole] = useState<'couple' | 'planner'>(initialRole)
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [isLoading, setIsLoading]       = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSignup = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!name || !email || !password) { setError('All fields are required'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setIsLoading(true); setError('')
    try {
      await authService.signup({ name, email, password, role })
      router.push(role === 'planner' ? '/planner' : '/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed. Please try again.')
    } finally { setIsLoading(false) }
  }

  return (
    <div className="rounded-2xl border p-7"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-md)' }}>
      <h1 className="text-2xl font-bold mb-1.5"
        style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
        Create account
      </h1>
      <p className="text-sm mb-6" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
        Guests, budget, ceremonies — all in one place
      </p>

      {showRoleToggle && (
        <div className="flex gap-1.5 p-1 rounded-xl mb-5" style={{ background: 'var(--bg-muted)' }}>
          {(['couple', 'planner'] as const).map(r => (
            <button key={r} type="button" onClick={() => setRole(r)}
              className="flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-all"
              style={{
                background: role === r ? 'var(--accent-primary)' : 'transparent',
                color: role === r ? '#ffffff' : 'var(--text-muted)',
                border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
              }}>
              {r === 'couple' ? 'We are a couple' : 'I am a planner'}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4" noValidate>
        <Input label="Full name" value={name} onChange={e => setName(e.target.value)}
          placeholder="Your name" leftAddon={<User className="h-4 w-4" />} autoFocus required />
        <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" leftAddon={<Mail className="h-4 w-4" />} required />
        <div className="relative">
          <Input label="Password" type={showPassword ? 'text' : 'password'} value={password}
            onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters"
            leftAddon={<Lock className="h-4 w-4" />} autoComplete="new-password" required />
          <button type="button" onClick={() => setShowPassword(s => !s)}
            className="absolute right-3 flex items-center justify-center rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
            style={{ top: '34px', minWidth: 32, minHeight: 32, color: 'var(--text-muted)', border: 'none', background: 'transparent', cursor: 'pointer' }}
            aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && (
          <div className="rounded-xl px-3 py-2.5 text-sm" role="alert"
            style={{ background: 'color-mix(in srgb, var(--danger) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--danger) 20%, transparent)', color: 'var(--danger)', fontFamily: 'var(--font-sans)' }}>
            {error}
          </div>
        )}
        <ShimmerButton className="w-full h-11 text-sm font-medium" type="submit" disabled={isLoading}
          style={{ borderRadius: 12, marginTop: 8 }}>
          {isLoading ? 'Creating account…' : 'Create account'}
        </ShimmerButton>
      </form>

      <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
        Already have an account?{' '}
        <Link href="/login" className="font-medium hover:underline" style={{ color: 'var(--accent-primary)' }}>
          Sign in
        </Link>
      </p>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Inner component that reads searchParams (must be inside Suspense)
───────────────────────────────────────────────────────────── */
function SignupInner() {
  const searchParams = useSearchParams()
  const roleParam = searchParams.get('role') as 'couple' | 'planner' | null

  const [weddingDate, setWeddingDate] = useState('')
  const [step, setStep] = useState<'date' | 'account'>('date')

  const darkScreen: React.CSSProperties = {
    minHeight: '100vh',
    background: '#0f0603',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  }

  /* ── SCREEN 1: Role gate ── */
  if (roleParam === null) {
    return (
      <div style={darkScreen}>
        <AuthMandala opacity={0.08} />
        <div className="animate-slide-up" style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <DiyaIcon size={20} style={{ color: '#e8904a', display: 'inline' }} />
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 600, color: '#fdf0e8', marginLeft: 9 }}>Vivaha</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.6rem, 4vw, 2rem)', fontWeight: 600, color: '#fdf0e8', letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: 8 }}>
            Who&apos;s planning?
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(253,240,232,0.5)', marginBottom: 28, fontFamily: 'var(--font-sans)' }}>
            We&apos;ll set up the right workspace for you.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

            {/* Couple card */}
            <Link href="/signup?role=couple" style={{ textDecoration: 'none' }}>
              <div style={{
                borderRadius: 16, padding: '22px 18px', cursor: 'pointer',
                border: '1px solid rgba(232,144,74,0.2)', background: 'rgba(255,255,255,0.03)',
                transition: 'border-color 160ms, background 160ms', textAlign: 'left',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(232,144,74,0.45)'; e.currentTarget.style.background = 'rgba(232,144,74,0.06)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(232,144,74,0.2)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
              >
                <div style={{ width: 38, height: 38, borderRadius: 11, background: 'rgba(232,144,74,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e8904a" strokeWidth="1.5" strokeLinecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: '#fdf0e8', marginBottom: 4 }}>We&apos;re a couple</div>
                <div style={{ fontSize: 12, color: 'rgba(253,240,232,0.5)', lineHeight: 1.5, marginBottom: 10 }}>Planning our own wedding.</div>
                <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 99, background: 'rgba(232,144,74,0.12)', color: '#e8904a', fontWeight: 600, letterSpacing: '0.03em' }}>Free to start</span>
              </div>
            </Link>

            {/* Planner card */}
            <Link href="/signup?role=planner" style={{ textDecoration: 'none' }}>
              <div style={{
                borderRadius: 16, padding: '22px 18px', cursor: 'pointer',
                border: '1px solid rgba(232,144,74,0.2)', background: 'rgba(255,255,255,0.03)',
                transition: 'border-color 160ms, background 160ms', textAlign: 'left',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(232,144,74,0.45)'; e.currentTarget.style.background = 'rgba(232,144,74,0.06)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(232,144,74,0.2)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
              >
                <div style={{ width: 38, height: 38, borderRadius: 11, background: 'rgba(232,144,74,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c08060" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: '#fdf0e8', marginBottom: 4 }}>I&apos;m a planner</div>
                <div style={{ fontSize: 12, color: 'rgba(253,240,232,0.5)', lineHeight: 1.5, marginBottom: 10 }}>I manage weddings for clients.</div>
                <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 99, background: 'rgba(253,240,232,0.06)', color: 'rgba(253,240,232,0.45)', fontWeight: 600, letterSpacing: '0.03em' }}>Free to start</span>
              </div>
            </Link>
          </div>
          <p style={{ fontSize: 12, color: 'rgba(253,240,232,0.4)', marginTop: 20, textAlign: 'center' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#e8904a', textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    )
  }

  /* ── SCREEN 2b: Planner ── */
  if (roleParam === 'planner') {
    return (
      <div style={darkScreen}>
        <AuthMandala opacity={0.08} />
        <div className="animate-slide-up" style={{ width: '100%', maxWidth: 380, position: 'relative', zIndex: 1 }}>
          <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(253,240,232,0.5)', textDecoration: 'none', marginBottom: 20 }}>
            ← Change role
          </Link>
          <SignupForm initialRole="planner" showRoleToggle={false} />
        </div>
      </div>
    )
  }

  /* ── SCREEN 2a: Couple date-first ── */
  const days = weddingDate ? daysUntil(weddingDate) : null
  const formattedDate = weddingDate
    ? new Date(weddingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''

  return (
    <div style={darkScreen}>
      <AuthMandala opacity={0.08} />
      <div className="animate-slide-up" style={{ width: '100%', maxWidth: 360, position: 'relative', zIndex: 1 }}>
        {step === 'date' ? (
          <>
            <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(253,240,232,0.5)', textDecoration: 'none', marginBottom: 20 }}>
              ← Change role
            </Link>
            <div style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.12em', color: '#e8904a', fontFamily: 'var(--font-sans)' }}>
                Couple workspace
              </span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.5rem, 4vw, 1.9rem)', fontWeight: 600, color: '#fdf0e8', letterSpacing: '-0.03em', lineHeight: 1.2, marginBottom: 22 }}>
              When is the big day?
            </h1>

            <input
              type="date"
              value={weddingDate}
              onChange={e => setWeddingDate(e.target.value)}
              style={{ width: '100%', padding: '14px 18px', borderRadius: 14, border: '1px solid rgba(232,144,74,0.25)', background: 'rgba(255,255,255,0.04)', color: '#fdf0e8', fontSize: '1.1rem', fontFamily: 'var(--font-heading)', fontWeight: 600, colorScheme: 'dark', boxSizing: 'border-box' } as React.CSSProperties}
            />

            {days !== null && days >= 0 && (
              <div style={{ textAlign: 'center', margin: '20px 0' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(4rem,14vw,6rem)', fontWeight: 600, color: '#e8904a', lineHeight: 0.9, letterSpacing: '-0.05em', display: 'block' }}>
                  {days}
                </span>
                <span style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.18em', color: 'rgba(253,240,232,0.45)', display: 'block', marginTop: 8 }}>
                  days to go
                </span>
              </div>
            )}

            <ShimmerButton
              className="w-full"
              style={{ borderRadius: 12, height: 44, marginTop: 8 }}
              disabled={!weddingDate}
              onClick={() => setStep('account')}
            >
              Continue
            </ShimmerButton>
          </>
        ) : (
          <>
            {/* Mini countdown pinned at top */}
            {days !== null && (
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: 600, color: '#e8904a', letterSpacing: '-0.04em' }}>
                  {days}
                </span>
                <span style={{ fontSize: 12, color: 'rgba(253,240,232,0.45)', marginLeft: 8, fontFamily: 'var(--font-sans)' }}>
                  days · {formattedDate}
                </span>
              </div>
            )}
            <SignupForm initialRole="couple" showRoleToggle={false} />
          </>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Page export — Suspense wrapper preserved
───────────────────────────────────────────────────────────── */
export default function SignupPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#0f0603', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="rounded-2xl border p-7 animate-pulse space-y-4"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', width: 380 }}>
          <div className="h-8 rounded-xl w-48" style={{ background: 'var(--bg-muted)' }} />
          <div className="h-11 rounded-xl" style={{ background: 'var(--bg-muted)' }} />
          <div className="h-11 rounded-xl" style={{ background: 'var(--bg-muted)' }} />
          <div className="h-11 rounded-xl" style={{ background: 'var(--accent-muted)' }} />
        </div>
      </div>
    }>
      <SignupInner />
    </Suspense>
  )
}
