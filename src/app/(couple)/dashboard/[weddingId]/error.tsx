'use client'
import { useEffect } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import Link from 'next/link'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[Dashboard error]', error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-8 text-center animate-slide-up">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl mb-5"
        style={{ background: 'color-mix(in srgb, var(--danger) 12%, transparent)' }}
      >
        <AlertTriangle className="h-8 w-8" style={{ color: 'var(--danger)' }} />
      </div>

      <h2
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.5rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.02em',
          marginBottom: '0.5rem',
        }}
      >
        Something went wrong
      </h2>
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          maxWidth: 380,
          lineHeight: 1.6,
          marginBottom: '1.75rem',
        }}
      >
        {error.message || 'An unexpected error occurred. Your data is safe — try refreshing or go back to the dashboard.'}
      </p>

      <div className="flex gap-3 flex-wrap justify-center">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all"
          style={{
            background: 'var(--accent-primary)',
            color: '#fff',
            fontFamily: 'var(--font-sans)',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all"
          style={{
            background: 'var(--bg-muted)',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-sans)',
            textDecoration: 'none',
          }}
        >
          <Home className="h-4 w-4" />
          Dashboard home
        </Link>
      </div>

      {error.digest && (
        <p
          className="mt-5 text-xs"
          style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}
        >
          Error ID: {error.digest}
        </p>
      )}
    </div>
  )
}
