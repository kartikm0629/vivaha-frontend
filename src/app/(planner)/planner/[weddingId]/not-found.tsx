import Link from 'next/link'
import { SearchX, Home, ArrowLeft } from 'lucide-react'

export default function WeddingNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-8 text-center animate-slide-up">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl mb-5"
        style={{ background: 'var(--bg-muted)' }}
      >
        <SearchX className="h-8 w-8" style={{ color: 'var(--text-muted)' }} />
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
        Wedding not found
      </h2>
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          maxWidth: 360,
          lineHeight: 1.6,
          marginBottom: '1.75rem',
        }}
      >
        This wedding doesn&rsquo;t exist, or you may not have access to it. Check the link or go back to your dashboard.
      </p>

      <div className="flex gap-3 flex-wrap justify-center">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          style={{
            background: 'var(--accent-primary)',
            color: '#fff',
            fontFamily: 'var(--font-sans)',
            textDecoration: 'none',
          }}
        >
          <Home className="h-4 w-4" />
          My weddings
        </Link>
        <Link
          href="javascript:history.back()"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          style={{
            background: 'var(--bg-muted)',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-sans)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft className="h-4 w-4" />
          Go back
        </Link>
      </div>
    </div>
  )
}
