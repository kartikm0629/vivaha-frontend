'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { useAuth } from '@/hooks/useAuth'
import { AuthMandala } from '@/components/auth/AuthMandala'

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [isLoading, setIsLoading] = useState(false)

  const validateEmail = (v: string) => {
    if (!v) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address'
    return ''
  }

  const handleBlurEmail = () => {
    const err = validateEmail(email)
    setFieldErrors(prev => ({ ...prev, email: err }))
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const emailErr = validateEmail(email)
    const passErr = !password ? 'Password is required' : ''
    setFieldErrors({ email: emailErr, password: passErr })
    if (emailErr || passErr) return
    setIsLoading(true)
    setError('')
    try {
      await login(email, password)
      const stored = document.cookie + localStorage.getItem('vivaha-user') || ''
      void stored
      router.push('/dashboard')
    } catch {
      setError('Incorrect email or password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0603', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
      <AuthMandala opacity={0.08} />

      <div className="animate-slide-up" style={{ width: '100%', maxWidth: 380, position: 'relative', zIndex: 1 }}>
        <div style={{
          background: 'var(--bg-card)',
          border: '0.5px solid rgba(232,144,74,0.2)',
          borderRadius: 20,
          padding: '32px 28px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
          width: '100%',
          maxWidth: 380,
          position: 'relative',
          zIndex: 1,
        }}>
          {/* Brand mark */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
            <DiyaIcon size={18} style={{ color: 'var(--accent-primary)' }} />
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>Vivaha</span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-1.5" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}>Welcome back</h1>
          <p className="text-sm text-[var(--text-muted)] mb-6">Sign in to your wedding workspace</p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: '' })) }}
              onBlur={handleBlurEmail}
              placeholder="you@example.com"
              leftAddon={<Mail className="h-4 w-4" />}
              autoComplete="email"
              autoFocus
              error={fieldErrors.email}
              required
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors(p => ({ ...p, password: '' })) }}
                placeholder="••••••••"
                leftAddon={<Lock className="h-4 w-4" />}
                autoComplete="current-password"
                error={fieldErrors.password}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                className="absolute right-3 flex items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)]"
                style={{ top: '34px', minWidth: 32, minHeight: 32, color: 'var(--text-muted)', border: 'none', background: 'transparent', cursor: 'pointer' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {/* Forgot password */}
            <div className="flex justify-end -mt-1">
              <Link
                href="/forgot-password"
                className="text-xs hover:underline transition-colors"
                style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)' }}
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <div
                className="flex items-start gap-2 rounded-xl px-3 py-2.5"
                style={{ background: 'color-mix(in srgb, var(--danger) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--danger) 25%, transparent)' }}
                role="alert"
              >
                <p className="text-sm" style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)' }}>{error}</p>
              </div>
            )}

            <ShimmerButton
              className="w-full h-11 text-sm font-medium"
              type="submit"
              disabled={isLoading}
              style={{ borderRadius: 12, marginTop: 8 }}
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
            </ShimmerButton>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
            New to Vivaha?{' '}
            <Link href="/signup" className="font-medium hover:underline" style={{ color: 'var(--accent-primary)' }}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
