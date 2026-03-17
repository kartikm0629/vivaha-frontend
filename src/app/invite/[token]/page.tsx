'use client'
import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { memberService } from '@/services/member.service'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { DiyaIcon } from '@/components/ui/diya-icon'
import toast from 'react-hot-toast'

export default function InvitePage() {
  const { token } = useParams<{ token: string }>()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState('')

  const handleAccept = async () => {
    setIsLoading(true)
    setError('')
    try {
      const result = await memberService.acceptInvite(token)
      setAccepted(true)
      toast.success('Invite accepted! Joining workspace…')
      setTimeout(() => router.push(`/dashboard/${result.weddingId}`), 1500)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid or expired invite link.'
      setError(msg)
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 animate-slide-up"
      style={{ background: 'var(--bg-primary)' }}
    >
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <DiyaIcon size={22} style={{ color: 'var(--accent-primary)' }} />
          <span
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.3rem',
              fontWeight: 600,
              letterSpacing: '-0.01em',
              color: 'var(--text-primary)',
            }}
          >
            Vivaha
          </span>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl border text-center p-8"
          style={{
            background: 'var(--bg-card)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* Icon */}
          <div
            className="flex items-center justify-center rounded-2xl mx-auto mb-5"
            style={{ width: 64, height: 64, background: 'var(--accent-muted)' }}
          >
            <DiyaIcon size={28} style={{ color: 'var(--accent-primary)' }} />
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.75rem',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              marginBottom: '0.5rem',
            }}
          >
            You&rsquo;re invited
          </h1>

          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              marginBottom: '2rem',
            }}
          >
            You&rsquo;ve been invited to join a wedding workspace on Vivaha. Accept to start collaborating.
          </p>

          {accepted ? (
            <div className="flex flex-col items-center gap-3">
              <div
                className="rounded-full flex items-center justify-center"
                style={{ width: 48, height: 48, background: 'color-mix(in srgb, var(--success) 12%, transparent)' }}
              >
                <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="var(--success)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--success)' }}>
                Joined! Taking you to the workspace…
              </p>
            </div>
          ) : (
            <>
              {error && (
                <div
                  className="rounded-xl px-4 py-3 mb-4 text-sm"
                  style={{
                    background: 'color-mix(in srgb, var(--danger) 8%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--danger) 25%, transparent)',
                    color: 'var(--danger)',
                    fontFamily: 'var(--font-sans)',
                  }}
                  role="alert"
                >
                  {error}
                </div>
              )}
              <ShimmerButton
                onClick={handleAccept}
                disabled={isLoading}
                className="w-full h-11"
                style={{ borderRadius: 12, fontSize: 15, fontWeight: 600 }}
              >
                {isLoading ? 'Accepting…' : 'Accept invitation'}
              </ShimmerButton>
            </>
          )}
        </div>

        <p
          className="text-center mt-5 text-xs"
          style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}
        >
          Invite links expire after 7 days. Contact the sender if yours has expired.
        </p>
      </div>
    </div>
  )
}
