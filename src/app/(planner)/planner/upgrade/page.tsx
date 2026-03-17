'use client'
import Link from 'next/link'
import { ArrowLeft, Check, Sparkles, BarChart3, Users, Calendar, FileText, UserCog, Zap, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { MagicCard } from '@/components/ui/magic-card'
import { useAuth } from '@/hooks/useAuth'
import { GlowButton } from '@/components/ui/GlowButton'

const FREE_FEATURES = [
  '1 active wedding',
  'Full guest management & RSVP',
  'Event & ceremony planning',
  'Task management',
  'Budget tracking',
  'Basic vendor contact storage (10 vendors)',
  'Accommodation assignment',
  'Invite clients to collaborate',
  'Activity feed',
]

const PRO_FEATURES = [
  { icon: TrendingUp, label: 'Unlimited weddings',      desc: 'Manage as many clients as your business needs.' },
  { icon: Users,      label: 'Full client CRM',         desc: 'Profiles, notes, source tracking, and status for every client.' },
  { icon: BarChart3,  label: 'Business analytics',      desc: 'Revenue tracking, task completion rates, and business insights.' },
  { icon: Calendar,   label: 'Cross-wedding calendar',  desc: 'All your wedding dates in one view. Never double-book.' },
  { icon: UserCog,    label: 'Team management',         desc: 'Add co-planners, assistants, and coordinators.' },
  { icon: FileText,   label: 'Reports & exports',       desc: 'Wedding summaries, financial reports, and client lists.' },
  { icon: Zap,        label: 'Vendor management system', desc: 'Full vendor database with unlimited vendors.' },
  { icon: Sparkles,   label: 'Priority support',        desc: 'Email responses within 4 hours.' },
]

export default function PlannerUpgradePage() {
  const { user } = useAuth()
  const isPro = user?.plan === 'pro'

  if (isPro) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center max-w-sm animate-slide-up">
          <div className="flex items-center justify-center rounded-full mx-auto mb-4"
            style={{ width: 64, height: 64, background: 'color-mix(in srgb, var(--success) 12%, transparent)' }}>
            <Check className="h-7 w-7" style={{ color: 'var(--success)' }} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
            You&apos;re on Planner Pro
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 24 }}>
            All planner features are unlocked.
          </p>
          <Link href="/planner" style={{ color: 'var(--info)', textDecoration: 'none', fontFamily: 'var(--font-sans)', fontSize: '0.875rem' }}>
            ← Back to planner
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen animate-slide-up" style={{ background: 'var(--bg-primary)' }}>
{/* Jali */}
      <div className="fixed inset-0 opacity-[0.025] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        <Link href="/planner"
          className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:text-[var(--info)]"
          style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back to planner
        </Link>

        {/* Brand with Planner badge */}
        <div className="flex items-center gap-2.5 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--info)' }} />
          <div>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>Vivaha</span>
            <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded"
              style={{ background: 'color-mix(in srgb, var(--info) 12%, transparent)', color: 'var(--info)', letterSpacing: '0.06em' }}>
              PLANNER
            </span>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
            style={{ background: 'color-mix(in srgb, var(--info) 12%, transparent)', color: 'var(--info)' }}>
            <Sparkles className="h-3.5 w-3.5" />
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Planner Pro
            </span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.875rem, 5vw, 2.75rem)', fontWeight: 600, letterSpacing: '-0.025em', color: 'var(--text-primary)', lineHeight: 1.1, marginBottom: '0.75rem' }}>
            More weddings, more tools
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Everything in the free plan, plus tools built for professional wedding planners.
          </p>
        </div>

        {/* Pro feature cards */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {PRO_FEATURES.map((f, i) => {
            const Icon = f.icon
            return (
              <MagicCard key={f.label}
                className="rounded-2xl border animate-slide-up"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', padding: '1.125rem', animationDelay: `${i * 50}ms`, borderLeft: '3px solid var(--info)' }}
                gradientColor="var(--info)" gradientOpacity={0.05}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center justify-center rounded-xl flex-shrink-0"
                    style={{ width: 34, height: 34, background: 'color-mix(in srgb, var(--info) 12%, transparent)', color: 'var(--info)' }}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{f.label}</p>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
              </MagicCard>
            )
          })}
        </div>

        {/* Pricing card */}
        <div className="rounded-2xl border overflow-hidden mb-6"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-md)' }}>
          <div className="p-6 text-center relative overflow-hidden" style={{ background: 'var(--info)' }}>
            <div className="absolute inset-0 opacity-10 pointer-events-none"
              style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />
            <div className="relative z-10">
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)', marginBottom: '0.5rem' }}>
                Planner Pro
              </p>
              <div className="flex items-baseline justify-center gap-1 mb-1">
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 600, color: '#fff', lineHeight: 1, letterSpacing: '-0.03em' }}>₹149</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.75)' }}>/month</span>
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)' }}>
                Or ₹1,499/year — save 16%
              </p>
            </div>
          </div>

          <div className="p-6">
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              All pro features included
            </p>
            <div className="space-y-2 mb-6">
              {PRO_FEATURES.map(f => (
                <div key={f.label} className="flex items-center gap-2.5">
                  <div className="flex items-center justify-center rounded-full flex-shrink-0"
                    style={{ width: 20, height: 20, background: 'color-mix(in srgb, var(--success) 12%, transparent)' }}>
                    <Check className="h-3 w-3" style={{ color: 'var(--success)' }} />
                  </div>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-primary)' }}>{f.label}</span>
                </div>
              ))}
            </div>
            <GlowButton
              className="w-full"
              onClick={() => toast('Upgrade available soon — contact support@vivaha.app')}
              style={{ height: 44, borderRadius: 12, fontSize: 14 }}
            >
              <Sparkles className="h-4 w-4" style={{ flexShrink: 0 }} />
              Upgrade to Planner Pro — ₹149/month
            </GlowButton>
            <p className="text-center mt-3" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Cancel anytime · Secure payment via Razorpay
            </p>
          </div>
        </div>

        {/* Free plan reminder */}
        <div className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
            Always free
          </p>
          <div className="grid sm:grid-cols-2 gap-y-2 gap-x-4">
            {FREE_FEATURES.map(f => (
              <div key={f} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--success)' }} />
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
