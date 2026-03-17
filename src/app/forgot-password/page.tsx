'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Mail } from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { Input } from '@/components/ui/input'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { authService } from '@/services/auth.service'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const validateEmail = (v: string) => {
    if (!v) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address'
    return ''
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const err = validateEmail(email)
    if (err) { setEmailError(err); return }
    setIsLoading(true)
    try {
      await authService.forgotPassword(email)
    } catch {
      // Always show success to prevent email enumeration
    } finally {
      setIsLoading(false)
      setSent(true)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 animate-slide-up"
      style={{ background: 'var(--bg-primary)' }}
    >
      <div className="w-full max-w-sm">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm hover:text-[var(--text-primary)] transition-colors mb-8"
          style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>

        <div className="flex items-center gap-2 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Vivaha
          </span>
        </div>

        <div
          className="rounded-2xl border p-7"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-md)' }}
        >
          {sent ? (
            /* Success state */
            <div className="text-center py-4">
              <div
                className="rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ width: 56, height: 56, background: 'color-mix(in srgb, var(--success) 12%, transparent)' }}
              >
                <Mail className="h-6 w-6" style={{ color: 'var(--success)' }} />
              </div>
              <h1
                style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '0.5rem' }}
              >
                Check your email
              </h1>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                If <strong style={{ color: 'var(--text-primary)' }}>{email}</strong> is registered, you&rsquo;ll receive a reset link within a few minutes. Check your spam folder too.
              </p>
              <Link
                href="/login"
                style={{
                  display: 'inline-flex', alignItems: 'center',
                  fontSize: '0.875rem', fontWeight: 500,
                  color: 'var(--accent-primary)',
                  textDecoration: 'none',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            /* Form state */
            <>
              <h1
                style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '0.4rem' }}
              >
                Reset your password
              </h1>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Enter your email and we&rsquo;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); if (emailError) setEmailError('') }}
                  onBlur={() => setEmailError(validateEmail(email))}
                  placeholder="you@example.com"
                  leftAddon={<Mail className="h-4 w-4" />}
                  autoComplete="email"
                  autoFocus
                  error={emailError}
                  required
                />
                <ShimmerButton
                  className="w-full h-11 text-sm font-medium"
                  type="submit"
                  disabled={isLoading}
                  style={{ borderRadius: 12, marginTop: 4 }}
                >
                  {isLoading ? 'Sending…' : 'Send reset link'}
                </ShimmerButton>
              </form>

              <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                Remember your password?{' '}
                <Link href="/login" style={{ color: 'var(--accent-primary)', fontWeight: 500, textDecoration: 'none' }}>
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
