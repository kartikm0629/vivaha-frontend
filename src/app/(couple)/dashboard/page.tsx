'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, CalendarDays, MapPin, ArrowRight, Loader2 } from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { weddingService } from '@/services/wedding.service'
import { useAuth } from '@/hooks/useAuth'
import { isDemoActive } from '@/lib/demo-mode'
import { DEMO_WEDDING_ID } from '@/lib/demo-data'
import { daysUntil } from '@/lib/utils'
import type { Wedding } from '@/types/wedding.types'

export default function DashboardIndexPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { router.replace('/login'); return }

    // Planners get their own workspace — completely separate experience
    if ((user as { accountType?: string }).accountType === 'planner') {
      router.replace('/planner')
      return
    }

    // Demo shortcut — no API call needed
    if (isDemoActive()) {
      router.replace(`/dashboard/${DEMO_WEDDING_ID}`)
      return
    }

    weddingService.getAll().then(data => {
      if (data.length === 1) {
        // Single wedding — go straight in
        router.replace(`/dashboard/${data[0].id}`)
      } else if (data.length === 0) {
        // No weddings — go to creation
        router.replace('/dashboard/new')
      } else {
        // Multiple — show selector
        setWeddings(data)
        setIsLoading(false)
      }
    }).catch(() => {
      setIsLoading(false)
    })
  }, [user, authLoading, router])

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <DiyaIcon size={32} className="animate-pulse" style={{ color: 'var(--accent-primary)' }} />
          </div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Loading your weddings…
          </p>
        </div>
      </div>
    )
  }

  // Multi-wedding selector
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
      {/* Jali background */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />

      <div className="w-full max-w-lg animate-slide-up relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Vivaha
          </span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 600, letterSpacing: '-0.025em', color: 'var(--text-primary)', marginBottom: '0.375rem' }}>
          Your weddings
        </h1>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Choose a wedding to open
        </p>

        <div className="space-y-3 mb-5">
          {weddings.map((w, i) => {
            const days = daysUntil(w.date)
            return (
              <Link key={w.id} href={`/dashboard/${w.id}`}
                className="flex items-center gap-4 rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg group animate-slide-up"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', animationDelay: `${i * 60}ms`, boxShadow: 'var(--shadow-sm)' }}>
                {/* Accent circle with wedding initials — distinct per card */}
                <div className="flex items-center justify-center rounded-xl flex-shrink-0 font-semibold"
                  style={{ width: 44, height: 44, background: 'var(--accent-muted)', color: 'var(--accent-primary)', fontFamily: 'var(--font-heading)', fontSize: '1rem', letterSpacing: '-0.01em' }}>
                  {w.name.split(/[\s&+]+/).filter(Boolean).slice(0, 2).map((p: string) => p[0]?.toUpperCase() ?? '').join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                    {w.name}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <div className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(w.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    {w.city && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{w.city}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  {days !== null && days >= 0 && (
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: days === 0 ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                      {days === 0 ? 'Today!' : `${days}d`}
                    </span>
                  )}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" style={{ color: 'var(--accent-primary)' }} />
                </div>
              </Link>
            )
          })}
        </div>

        <Link href="/dashboard/new"
          className="flex items-center gap-3 rounded-2xl border-2 border-dashed p-4 transition-all hover:bg-[var(--bg-hover)]"
          style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-center rounded-xl"
            style={{ width: 44, height: 44, background: 'var(--bg-muted)' }}>
            <Plus className="h-5 w-5" style={{ color: 'var(--text-muted)' }} />
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
              Plan a new wedding
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Add another wedding
            </p>
          </div>
        </Link>
      </div>
    </div>
  )
}
