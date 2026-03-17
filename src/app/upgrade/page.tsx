'use client'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { ArrowLeft, Check, Sparkles, Building2, LayoutTemplate, Calendar, Bell, Zap } from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { GlowButton } from '@/components/ui/GlowButton'
import { MagicCard } from '@/components/ui/magic-card'
import { useThemeContext } from '@/context/ThemeContext'

const FREE_FEATURES = [
  'Unlimited guests with RSVP tracking',
  'Full budget tracking with expense management',
  'Shared task checklists',
  'Ceremony timeline (events)',
  'Shagun gift tracker',
  'Hotel room assignments',
  'Team collaboration (up to 3 members)',
  'Activity feed',
]

const PREMIUM_FEATURES = [
  { icon: Building2,     label: 'Vendor management',    desc: 'Track every vendor — caterer, photographer, decorator — with contacts and booking status.' },
  { icon: LayoutTemplate, label: 'Planning templates',  desc: 'Apply proven checklists for mehendi, sangeet, and full weddings. Create your own.' },
  { icon: Calendar,      label: 'Planner calendar',     desc: 'All your ceremony dates in one month view. Never double-book a function.' },
  { icon: Bell,          label: 'Smart reminders',      desc: 'Task deadlines, vendor call-backs, and payment reminders — delivered on time.' },
  { icon: Zap,           label: 'Priority support',     desc: 'Direct access to the Vivaha team — email responses within 4 hours.' },
]

const COMPARISON = [
  { category: 'Planning',    feature: 'Events & ceremony timeline',      free: true,  pro: true  },
  { category: 'Planning',    feature: 'Task checklists',                  free: true,  pro: true  },
  { category: 'Planning',    feature: 'Planning phase arc',               free: true,  pro: true  },
  { category: 'Planning',    feature: 'Booking window warnings',          free: true,  pro: true  },
  { category: 'Planning',    feature: 'Planning session + partner share', free: false, pro: true  },
  { category: 'Guests',      feature: 'Guest list & RSVP tracking',       free: true,  pro: true  },
  { category: 'Guests',      feature: 'Accommodation assignments',        free: true,  pro: true  },
  { category: 'Guests',      feature: 'Guest event share page',           free: false, pro: true  },
  { category: 'Budget',      feature: 'Expense tracking',                 free: true,  pro: true  },
  { category: 'Budget',      feature: 'Paid vs pending split',            free: true,  pro: true  },
  { category: 'Budget',      feature: 'Family budget split tracking',     free: false, pro: true  },
  { category: 'Vendors',     feature: 'Vendor list (up to 3)',            free: true,  pro: false },
  { category: 'Vendors',     feature: 'Unlimited vendors',                free: false, pro: true  },
  { category: 'Vendors',     feature: 'Side-by-side vendor compare',      free: false, pro: true  },
  { category: 'Vendors',     feature: 'Partner shortlist & rating',       free: false, pro: true  },
  { category: 'Team',        feature: 'Up to 3 members',                  free: true,  pro: true  },
  { category: 'Team',        feature: 'Coordinator role (view-only)',     free: false, pro: true  },
  { category: 'Shagun',      feature: 'Gift tracker',                     free: true,  pro: true  },
  { category: 'Reminders',   feature: 'Smart task & payment reminders',   free: false, pro: true  },
] as const

export default function UpgradePage() {
  const { theme } = useThemeContext()

  return (
    <div className="min-h-screen animate-slide-up" style={{ background: 'var(--bg-primary)' }}>
{/* Jali texture */}
      <div className="fixed inset-0 opacity-[0.025] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        <Link href="/profile"
          className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:text-[var(--accent-primary)]"
          style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>

        {/* Brand */}
        <div className="flex items-center gap-2.5 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>Vivaha</span>
        </div>

        {/* Headline */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
            style={{ background: 'var(--accent-muted)', color: 'var(--accent-primary)' }}>
            <Sparkles className="h-3.5 w-3.5" />
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Vivaha Premium
            </span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.875rem, 5vw, 2.75rem)', fontWeight: 600, letterSpacing: '-0.025em', color: 'var(--text-primary)', lineHeight: 1.1, marginBottom: '0.75rem' }}>
            More for your wedding
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Everything in the free plan, plus the tools serious planners need.
          </p>
        </div>

        {/* Premium feature cards */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {PREMIUM_FEATURES.map((f, i) => {
            const Icon = f.icon
            return (
              <MagicCard
                key={f.label}
                className="rounded-2xl border animate-slide-up"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', padding: '1.25rem', animationDelay: `${i * 60}ms`, borderLeft: '3px solid var(--accent-primary)' }}
                gradientColor="var(--accent-primary)"
                gradientOpacity={0.05}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center justify-center rounded-xl"
                    style={{ width: 36, height: 36, background: 'var(--accent-muted)', color: 'var(--accent-primary)' }}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {f.label}
                  </p>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {f.desc}
                </p>
              </MagicCard>
            )
          })}
        </div>

        {/* Feature comparison table */}
        <div
          className="rounded-2xl border overflow-hidden mb-8"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          {/* Sticky column headers */}
          <div
            className="grid sticky top-0 z-10"
            style={{
              gridTemplateColumns: '1fr 80px 80px',
              background: 'var(--bg-muted)',
              borderBottom: '1px solid var(--border)',
              padding: '10px 16px',
            }}
          >
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)' }}>
              Feature
            </span>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', textAlign: 'center' }}>
              Free
            </span>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-primary)', textAlign: 'center' }}>
              Pro ✦
            </span>
          </div>

          {/* Rows grouped by category */}
          {(() => {
            const categories = [...new Set(COMPARISON.map(r => r.category))]
            return categories.map(cat => (
              <div key={cat}>
                {/* Category label row */}
                <div style={{ padding: '6px 16px', background: 'var(--bg-muted)', borderBottom: '0.5px solid var(--border)' }}>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                    {cat}
                  </span>
                </div>
                {/* Feature rows */}
                {COMPARISON.filter(r => r.category === cat).map((row, i, arr) => (
                  <div
                    key={row.feature}
                    className="grid"
                    style={{
                      gridTemplateColumns: '1fr 80px 80px',
                      padding: '10px 16px',
                      borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : undefined,
                      transition: 'background 150ms',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = '')}
                  >
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                      {row.feature}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {row.free
                        ? <span style={{ fontSize: 14, color: 'var(--success)' }}>✓</span>
                        : <span style={{ fontSize: 14, color: 'var(--border-strong)', opacity: 0.4 }}>—</span>
                      }
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {row.pro
                        ? <span style={{ fontSize: 14, color: 'var(--accent-primary)', fontWeight: 600 }}>✓</span>
                        : <span style={{ fontSize: 14, color: 'var(--border-strong)', opacity: 0.4 }}>—</span>
                      }
                    </div>
                  </div>
                ))}
              </div>
            ))
          })()}
        </div>

        {/* Pricing card */}
        <div className="rounded-2xl border overflow-hidden mb-6"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-md)' }}>
          <div className="p-6 text-center" style={{ background: 'var(--accent-primary)', position: 'relative', overflow: 'hidden' }}>
            <div className="absolute inset-0 opacity-10 pointer-events-none"
              style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />
            <div className="relative z-10">
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)', marginBottom: '0.5rem' }}>
                Premium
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
              Everything in free, plus:
            </p>
            <div className="space-y-2.5 mb-6">
              {PREMIUM_FEATURES.map(f => (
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
              Upgrade to Premium — ₹149/month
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
