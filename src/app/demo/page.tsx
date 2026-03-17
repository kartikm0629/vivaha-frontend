'use client'
/**
 * /demo
 * Entry point for demo mode.
 *
 * Usage:
 *   /demo              — shows choice screen (couple or planner)
 *   /demo?role=couple  — activates couple demo, redirects to dashboard
 *   /demo?role=planner — activates planner demo, redirects to planner hub
 *   /demo?off          — clears demo mode
 */
import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { setDemoRole, getDemoRole } from '@/lib/demo-mode'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { DEMO_WEDDING_ID } from '@/lib/demo-data'
import { ArrowRight, Users, Briefcase, X } from 'lucide-react'

function DemoPageInner() {
  const router = useRouter()
  const params = useSearchParams()
  const roleParam = params.get('role') as 'couple' | 'planner' | null
  const off = params.get('off') !== null

  useEffect(() => {
    if (off) {
      setDemoRole(null)
      router.replace('/')
      return
    }
    if (roleParam === 'couple') {
      setDemoRole('couple')
      router.replace(`/dashboard/${DEMO_WEDDING_ID}`)
    } else if (roleParam === 'planner') {
      setDemoRole('planner')
      router.replace('/planner')
    }
  }, [roleParam, off, router])

  // If a role was passed, show a brief loading state while redirecting
  if (roleParam || off) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <DiyaIcon size={32} className="animate-pulse mx-auto mb-4" style={{ color: 'var(--accent-primary)' }} />
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            {off ? 'Exiting demo…' : 'Loading demo…'}
          </p>
        </div>
      </div>
    )
  }

  // Show choice screen
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
      {/* Jali background */}
      <div className="fixed inset-0 opacity-[0.025] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />

      <div className="relative z-10 w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Vivaha
          </span>
          <span className="ml-1 text-xs px-2 py-0.5 rounded-full font-semibold"
            style={{ background: 'var(--accent-muted)', color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)' }}>
            Demo
          </span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 600, letterSpacing: '-0.025em', color: 'var(--text-primary)', marginBottom: '0.5rem', lineHeight: 1.1 }}>
          Explore without signing up
        </h1>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.65 }}>
          Browse every feature with realistic data. Choose the experience you want to see.
        </p>

        <div className="space-y-3 mb-6">
          {/* Couple demo */}
          <button
            onClick={() => { setDemoRole('couple'); router.push(`/dashboard/${DEMO_WEDDING_ID}`) }}
            className="w-full flex items-start gap-4 rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg group"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-center justify-center rounded-xl flex-shrink-0 mt-0.5"
              style={{ width: 44, height: 44, background: 'var(--accent-muted)', color: 'var(--accent-primary)' }}>
              <Users className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Couple workspace
                </p>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                Priya &amp; Arjun&apos;s wedding — 247 guests, 5 ceremonies, ₹18L budget, vendors, accommodation, shagun. 47 days away.
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['Guests', 'Budget', 'Tasks', 'Events', 'Vendors', 'Shagun', 'Accommodation'].map(f => (
                  <span key={f} className="text-[10px] px-1.5 py-0.5 rounded"
                    style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </button>

          {/* Planner demo */}
          <button
            onClick={() => { setDemoRole('planner'); router.push('/planner') }}
            className="w-full flex items-start gap-4 rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg group"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--info)', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-center justify-center rounded-xl flex-shrink-0 mt-0.5"
              style={{ width: 44, height: 44, background: 'color-mix(in srgb, var(--info) 12%, transparent)', color: 'var(--info)' }}>
              <Briefcase className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Planner workspace
                  </p>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{ background: 'color-mix(in srgb, var(--info) 12%, transparent)', color: 'var(--info)', fontFamily: 'var(--font-sans)', letterSpacing: '0.05em' }}>
                    PRO
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 flex-shrink-0" style={{ color: 'var(--info)' }} />
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                Ananya Mehta&apos;s planning business — 3 weddings, analytics dashboard, client CRM, team, calendar, reports.
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['Multi-wedding', 'Analytics', 'Clients', 'Calendar', 'Team', 'Reports'].map(f => (
                  <span key={f} className="text-[10px] px-1.5 py-0.5 rounded"
                    style={{ background: 'color-mix(in srgb, var(--info) 8%, transparent)', color: 'var(--info)', fontFamily: 'var(--font-sans)' }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </button>
        </div>

        {/* Note */}
        <p className="text-center text-xs mb-4" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
          All data is local and pre-loaded — no account, no backend, no network calls.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link href="/" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'none' }}
            className="hover:text-[var(--text-primary)] transition-colors">
            Back to home
          </Link>
          <span style={{ color: 'var(--border)' }}>·</span>
          <Link href="/signup" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 500 }}>
            Create a real account
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function DemoPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <DiyaIcon size={28} className="animate-pulse" style={{ color: 'var(--accent-primary)' }} />
      </div>
    }>
      <DemoPageInner />
    </Suspense>
  )
}
