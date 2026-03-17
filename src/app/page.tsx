'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useThemeContext } from '@/context/ThemeContext'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { MagicCard } from '@/components/ui/magic-card'
import { GlowButton } from '@/components/ui/GlowButton'
import { Sun, Moon } from 'lucide-react'

/* ── Scroll hook ─────────────────────────────────────────────────────────── */
function useScrolled(offset = 10) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > offset)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [offset])
  return scrolled
}

/* ── Reduced motion hook ─────────────────────────────────────────────────── */
function useReducedMotion() {
  const [r, setR] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setR(mq.matches)
    const h = (e: MediaQueryListEvent) => setR(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return r
}

/* ── FadeIn component ────────────────────────────────────────────────────── */
function FadeIn({ children, delay = 0, className = '' }: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) { setVisible(true); return }
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.06 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [reduced])

  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      transition: reduced ? 'none' : `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
    }}>
      {children}
    </div>
  )
}

/* ── Feature data ────────────────────────────────────────────────────────── */
const FEATURES = [
  {
    num: '01',
    label: 'Guests & RSVP',
    desc: 'Every guest confirmed, declined, or pending — group filters, phone numbers, and WhatsApp sharing built in.',
  },
  {
    num: '02',
    label: 'Budget',
    desc: "Track vendor payments, see what's paid and what's outstanding, and catch overdue amounts before they become a problem.",
  },
  {
    num: '03',
    label: 'Ceremony timeline',
    desc: 'Mehendi, haldi, sangeet, the wedding day — each ceremony with its venue, time, and notes in one view.',
  },
  {
    num: '04',
    label: 'Task list',
    desc: 'Assign tasks across family members, mark progress from any device. Shared by everyone working on the wedding.',
  },
  {
    num: '05',
    label: 'Shagun',
    desc: 'Record every gift and cash offering by ceremony. Return gifts too. Built specifically for Indian wedding customs.',
  },
  {
    num: '06',
    label: 'Accommodation',
    desc: 'Assign hotel rooms to out-of-town guests. Track check-in dates and which property holds which family.',
  },
]

/* ── Main page ───────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const scrolled = useScrolled()
  const { theme, toggleTheme } = useThemeContext()
  const dark = theme === 'dark'
  const heroBg = dark ? '#0f0603' : 'var(--bg-primary)'
  const heroText = dark ? '#f5e6d3' : 'var(--text-primary)'
  const heroMuted = dark ? 'rgba(245,230,211,0.7)' : 'var(--text-secondary)'
  const heroSubtle = dark ? 'rgba(245,230,211,0.45)' : 'var(--text-muted)'
  const navBrandColor = scrolled ? 'var(--text-primary)' : (dark ? '#f5e6d3' : 'var(--text-primary)')
  const navIconColor = scrolled ? 'var(--accent-primary)' : (dark ? '#c8581a' : 'var(--accent-primary)')

  /* Feature cards stagger reveal — wrapping each in a plain div so
     data-card-index reaches the DOM (MagicCard doesn't forward data-*) */
  const cardsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = cardsRef.current
    if (!container) return
    const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-card-index]'))
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const wrapper = entry.target as HTMLElement
          const idx = Number(wrapper.dataset.cardIndex ?? 0)
          setTimeout(() => wrapper.classList.add('card-in'), idx * 70)
          obs.unobserve(wrapper)
        }
      })
    }, { threshold: 0.08 })
    cards.forEach(c => obs.observe(c))
    return () => obs.disconnect()
  }, [])

  return (
    <div style={{ fontFamily: 'var(--font-sans)', minHeight: '100vh' }}>

      {/* ━━━ 1. NAV ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <nav
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: scrolled ? 'var(--bg-card)' : 'transparent',
          borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
          height: scrolled ? 48 : 64,
          transition: 'height 200ms cubic-bezier(0.4,0,0.2,1), background 200ms ease, border-color 200ms ease',
        }}
      >
        <div style={{
          maxWidth: 1100, margin: '0 auto', padding: '0 24px',
          height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <DiyaIcon size={20} style={{ color: navIconColor, flexShrink: 0 }} />
            <span style={{
              fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 600,
              letterSpacing: '-0.01em', color: navBrandColor,
              transition: 'color 200ms ease',
            }}>
              Vivaha
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={toggleTheme}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 36, height: 36, borderRadius: 10,
                border: 'none', background: 'transparent', cursor: 'pointer',
                color: scrolled ? 'var(--text-muted)' : 'rgba(245,230,211,0.6)',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = scrolled ? 'var(--bg-hover)' : 'rgba(255,255,255,0.08)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun style={{ width: 15, height: 15 }} /> : <Moon style={{ width: 15, height: 15 }} />}
            </button>

            <Link
              href="/demo"
              style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '7px 16px', borderRadius: 10,
                fontSize: 13, fontWeight: 500,
                color: scrolled ? 'var(--accent-primary)' : '#c8581a',
                textDecoration: 'none',
                background: scrolled ? 'var(--accent-muted)' : 'rgba(200,88,26,0.12)',
                transition: 'background 150ms',
              }}
            >
              Try demo
            </Link>

            <GlowButton
              style={{ borderRadius: 10, padding: '7px 18px', fontSize: 13 }}
              onClick={() => { window.location.href = '/login' }}
            >
              Sign in
            </GlowButton>
          </div>
        </div>
      </nav>

      {/* ━━━ 2. HERO (always dark) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/* No MandalaBackground here — the global one in layout.tsx already renders.
          The hero bg (#0f0603) provides the dark canvas. */}
      <section
        style={{
          position: 'relative',
          background: heroBg,
          overflow: 'hidden',
          paddingTop: 64,
          isolation: 'isolate',
        }}
      >
        {/* Jali overlay */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px',
            opacity: 0.035, pointerEvents: 'none', zIndex: 0,
          }}
        />

        {/* Shimmer stripe */}
        <div style={{
          position: 'absolute', top: 64, left: 0, right: 0, height: '1.5px',
          background: 'linear-gradient(90deg, #0f0603 0%, #c8581a 25%, #fbbf24 50%, #c8581a 75%, #0f0603 100%)',
          backgroundSize: '300% 100%',
          animation: 'shimmerStripe 8s ease-in-out infinite',
          zIndex: 1,
        }} />

        <div style={{
          maxWidth: 780, margin: '0 auto',
          padding: 'clamp(80px, 12vw, 140px) 24px clamp(80px, 12vw, 130px)',
          position: 'relative', zIndex: 2,
          textAlign: 'center',
        }}>
          {/* Countdown */}
          <FadeIn>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(4rem, 12vw, 8rem)',
              fontWeight: 600, color: '#c8581a',
              lineHeight: 1, marginBottom: 8,
              letterSpacing: '-0.04em', opacity: 0.9,
            }}>47</div>
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 600,
              letterSpacing: '0.15em', textTransform: 'uppercase',
              color: 'rgba(200,88,26,0.6)', marginBottom: 32,
            }}>
              days until the wedding
            </p>
          </FadeIn>

          {/* Pill */}
          <FadeIn delay={60}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              padding: '5px 14px', borderRadius: 999,
              background: 'rgba(200,88,26,0.15)',
              border: '1px solid rgba(200,88,26,0.3)',
              color: '#d4884a', fontSize: 11, fontWeight: 600,
              letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 28,
            }}>
              <DiyaIcon size={10} style={{ flexShrink: 0 }} />
              Built for Indian weddings
            </div>
          </FadeIn>

          {/* H1 */}
          <FadeIn delay={120}>
            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.4rem, 6vw, 4rem)',
              fontWeight: 600, lineHeight: 1.06,
              letterSpacing: '-0.028em', color: heroText, marginBottom: 22,
            }}>
              Your wedding,{' '}
              <em style={{ fontStyle: 'italic', color: '#c8581a' }}>finally organised.</em>
            </h1>
          </FadeIn>

          {/* Subtext */}
          <FadeIn delay={180}>
            <p style={{
              fontSize: 'clamp(15px, 2.5vw, 18px)', lineHeight: 1.75,
              color: heroMuted, maxWidth: 520, margin: '0 auto 40px',
            }}>
              Guests, budget, ceremonies, tasks, shagun. Everything an Indian wedding needs. Nothing it doesn&rsquo;t.
            </p>
          </FadeIn>

          {/* CTA */}
          <FadeIn delay={230}>
            <GlowButton
              style={{ borderRadius: 14, fontSize: 16, fontWeight: 600, padding: '14px 40px' }}
              onClick={() => { window.location.href = '/signup' }}
            >
              Start planning free
            </GlowButton>
            <p style={{ marginTop: 18, fontSize: 13, color: heroSubtle }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color: 'rgba(200,88,26,0.8)', textDecoration: 'none', fontWeight: 500 }}>
                Sign in
              </Link>
            </p>
          </FadeIn>
        </div>
      </section>

      {/* ━━━ 3. GRADIENT BRIDGE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div style={{ height: 110, background: 'linear-gradient(to bottom, #0f0603, var(--bg-primary))' }} />

      {/* ━━━ 4. CEREMONY BAND ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '18px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <span style={{
            fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600,
            letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)',
          }}>
            Ceremonies
          </span>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
            {['Mehendi', 'Haldi', 'Sangeet', 'Ceremony', 'Reception'].map((name, i, arr) => (
              <span key={name} style={{ display: 'inline-flex', alignItems: 'center' }}>
                <span style={{
                  fontFamily: 'var(--font-heading)', fontStyle: 'italic',
                  fontSize: 'clamp(1rem, 2.5vw, 1.35rem)', fontWeight: 400,
                  color: 'var(--text-secondary)', letterSpacing: '-0.01em',
                  padding: '0 14px',
                }}>
                  {name}
                </span>
                {i < arr.length - 1 && (
                  <span aria-hidden="true" style={{ width: 1, height: 16, background: 'var(--border)', display: 'inline-block', flexShrink: 0 }} />
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ━━━ 5. STATEMENT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <FadeIn>
        <section style={{ maxWidth: 1100, margin: '0 auto', padding: 'clamp(64px, 9vw, 110px) 24px' }}>
          <div style={{ maxWidth: 700 }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2rem, 5vw, 3.5rem)',
              fontWeight: 600, lineHeight: 1.08,
              letterSpacing: '-0.028em', color: 'var(--text-primary)', marginBottom: 24,
            }}>
              No wedding app was built for this.{' '}
              <em style={{ fontStyle: 'italic', color: 'var(--accent-primary)' }}>Until now.</em>
            </h2>
            <p style={{
              fontSize: 'clamp(15px, 2vw, 18px)', lineHeight: 1.75,
              color: 'var(--text-secondary)', maxWidth: 560,
            }}>
              Indian weddings span multiple days, multiple families, multiple cities.
              They have shagun rituals, guest counts in the hundreds, and vendor lists
              that would fill a notebook. Vivaha was built from scratch for exactly this.
            </p>
          </div>
        </section>
      </FadeIn>

      {/* ━━━ 6. APP MOCK ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <FadeIn>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px 80px' }}>
          <div style={{
            borderRadius: 20, overflow: 'hidden',
            border: '1px solid var(--border)', background: 'var(--bg-card)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.1)',
          }}>
            {/* macOS chrome */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 16px', borderBottom: '1px solid var(--border)',
              background: 'var(--bg-muted)',
            }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {['#fc5f57', '#febc2e', '#27c840'].map(c => (
                  <div key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c, opacity: 0.7 }} />
                ))}
              </div>
              <div style={{
                flex: 1, height: 22, borderRadius: 6, background: 'var(--bg-hover)',
                display: 'flex', alignItems: 'center', paddingLeft: 10,
                margin: '0 12px', fontSize: 10, color: 'var(--text-muted)',
                fontFamily: 'var(--font-sans)',
              }}>
                vivaha.app/dashboard
              </div>
            </div>

            {/* Dashboard layout — responsive: stacks on mobile */}
            <div style={{
              padding: 16,
              display: 'grid',
              gridTemplateColumns: 'min(160px, 35%) 1fr',
              gap: 14, minHeight: 280,
            }}>
              {/* Sidebar */}
              <div style={{ background: 'var(--bg-muted)', borderRadius: 12, padding: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, padding: '2px 8px' }}>
                  <DiyaIcon size={13} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Vivaha
                  </span>
                </div>
                {['Overview', 'Guests', 'Events', 'Budget', 'Tasks', 'Shagun'].map((item, i) => (
                  <div key={item} style={{
                    padding: '5px 8px', borderRadius: 7, marginBottom: 2,
                    background: i === 0 ? 'var(--bg-hover)' : 'transparent',
                    fontSize: 10, color: i === 0 ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-sans)',
                    borderLeft: i === 0 ? '2px solid var(--accent-primary)' : '2px solid transparent',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {item}
                  </div>
                ))}
              </div>

              {/* Main */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
                {/* Hero card */}
                <div style={{ borderRadius: 12, overflow: 'hidden', background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
                  <div style={{
                    height: '2px',
                    background: 'linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 25%, #fbbf24 50%, var(--accent-secondary) 75%, var(--accent-primary) 100%)',
                    backgroundSize: '300% 100%',
                    animation: 'shimmerStripe 8s ease-in-out infinite',
                  }} />
                  <div style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                        <circle cx="14" cy="14" r="11" stroke="var(--bg-hover)" strokeWidth="2.5" />
                        <circle cx="14" cy="14" r="11"
                          stroke="var(--accent-primary)" strokeWidth="2.5"
                          strokeDasharray="69.1" strokeDashoffset="20"
                          strokeLinecap="round" transform="rotate(-90 14 14)" />
                        <text x="14" y="17.5" textAnchor="middle" fontSize="7" fontWeight="600"
                          fill="var(--accent-primary)" fontFamily="var(--font-heading)">47</text>
                      </svg>
                      <div>
                        <p style={{ fontSize: 9, fontWeight: 600, color: 'var(--accent-primary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>days to go</p>
                        <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Priya &amp; Arjun</p>
                      </div>
                    </div>
                    <DiyaIcon size={20} style={{ color: 'var(--accent-primary)', opacity: 0.15, flexShrink: 0 }} />
                  </div>
                </div>

                {/* Ceremony rail — 3 cols, stays 3 cols but shrinks gracefully */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  {[
                    { name: 'Mehendi', date: 'Jan 14', opacity: 0.7 },
                    { name: 'Sangeet', date: 'Jan 15', opacity: 0.5 },
                    { name: 'Wedding', date: 'Jan 16', opacity: 0.35 },
                  ].map(c => (
                    <div key={c.name} style={{ borderRadius: 8, overflow: 'hidden', background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
                      <div style={{ height: 3, background: `rgba(200,88,26,${c.opacity})` }} />
                      <div style={{ padding: '5px 8px' }}>
                        <p style={{ fontSize: 9, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</p>
                        <p style={{ fontSize: 8, color: 'var(--text-muted)', marginTop: 1 }}>{c.date}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stats row — 2-col on very narrow, 4-col otherwise */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(50px, 1fr))', gap: 6 }}>
                  {[{ n: '247', l: 'Guests' }, { n: '₹18L', l: 'Budget' }, { n: '12', l: 'Tasks' }, { n: '5', l: 'Events' }].map(s => (
                    <div key={s.l} style={{ borderRadius: 8, padding: '7px 4px', textAlign: 'center', background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{s.n}</p>
                      <p style={{ fontSize: 8, color: 'var(--text-muted)', marginTop: 1 }}>{s.l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* ━━━ 7. FEATURES SECTION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px clamp(80px, 10vw, 120px)' }}>
        <FadeIn>
          {/* Header: stacks to single column on mobile */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: 24, marginBottom: 56, alignItems: 'end',
          }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 600,
              letterSpacing: '-0.025em', color: 'var(--text-primary)',
              lineHeight: 1.08, margin: 0,
            }}>
              Six tools. One wedding.
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--text-secondary)', margin: 0 }}>
              Each ceremony, each rupee, each guest — tracked where they belong. Built from first principles for how Indian weddings actually work.
            </p>
          </div>
        </FadeIn>

        {/* Feature cards — each wrapped in a plain div that carries data-card-index
            so the IntersectionObserver can target it (MagicCard doesn't forward data-*) */}
        <div
          ref={cardsRef}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 16 }}
        >
          {FEATURES.map((f, i) => (
            <div
              key={f.label}
              data-card-index={i}
              className="feature-card"
            >
              <MagicCard
                style={{
                  borderRadius: 20, padding: 28,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  minHeight: 180, display: 'flex', flexDirection: 'column', gap: 12,
                }}
                gradientColor="var(--accent-primary)"
                gradientOpacity={0.05}
              >
                <span style={{
                  fontFamily: 'var(--font-heading)', fontSize: '3.5rem', fontWeight: 600,
                  color: 'var(--accent-primary)', opacity: 0.08,
                  lineHeight: 1, letterSpacing: '-0.04em', display: 'block', marginBottom: -8,
                }}>
                  {f.num}
                </span>
                <p style={{
                  fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 600,
                  color: 'var(--text-primary)', letterSpacing: '-0.01em', margin: 0,
                }}>
                  {f.label}
                </p>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                  {f.desc}
                </p>
              </MagicCard>
            </div>
          ))}
        </div>
      </section>

      {/* ━━━ 8. SHAGUN SECTION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <FadeIn>
        <section style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'clamp(64px, 8vw, 100px) 24px', position: 'relative', overflow: 'hidden' }}>
            <div aria-hidden="true" style={{
              position: 'absolute', right: '-2%', top: '50%',
              transform: 'translateY(-50%)',
              fontFamily: 'var(--font-heading)', fontSize: 'clamp(160px, 22vw, 280px)',
              fontWeight: 700, color: 'var(--accent-primary)', opacity: 0.05,
              lineHeight: 1, pointerEvents: 'none', userSelect: 'none',
            }}>₹</div>
            <div style={{ maxWidth: 600, position: 'relative', zIndex: 1 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '4px 12px', borderRadius: 999,
                background: 'var(--accent-muted)', color: 'var(--accent-primary)',
                fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                marginBottom: 20,
              }}>
                Only on Vivaha
              </div>
              <h2 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', fontWeight: 600,
                letterSpacing: '-0.026em', lineHeight: 1.08, color: 'var(--text-primary)', marginBottom: 18,
              }}>
                Track shagun the way it actually works.
              </h2>
              <p style={{ fontSize: 'clamp(14px, 1.8vw, 17px)', lineHeight: 1.75, color: 'var(--text-secondary)' }}>
                Record every cash gift and envelope by ceremony — mehendi, sangeet, wedding, reception.
                Track who gave what, note return gifts, and never lose a record after the celebrations are over.
              </p>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* ━━━ 9. PROOF SECTION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <FadeIn>
        <section style={{ maxWidth: 1100, margin: '0 auto', padding: 'clamp(56px, 8vw, 90px) 24px' }}>
          {/* auto-fit wraps to 1-col on very narrow; stays 3-col at 480px+ */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 0 }}>
            {[
              { n: '₹35–40L', label: 'Typical Indian wedding spend (KPMG, 2023)' },
              { n: '10M+',    label: 'Indian weddings held every year' },
              { n: '₹999',   label: 'Full year of Vivaha Premium' },
            ].map((s, i) => (
              <div key={s.n} style={{
                textAlign: 'center',
                padding: 'clamp(24px, 4vw, 40px) 20px',
                borderLeft: i > 0 ? '1px solid var(--border)' : undefined,
              }}>
                <p style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(2.2rem, 6vw, 3.75rem)', fontWeight: 600,
                  color: 'var(--accent-primary)', letterSpacing: '-0.04em',
                  lineHeight: 1, marginBottom: 10,
                }}>
                  {s.n}
                </p>
                <p style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'clamp(11px, 1.5vw, 13px)', color: 'var(--text-muted)',
                  lineHeight: 1.5, maxWidth: 180, margin: '0 auto',
                }}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      </FadeIn>

      {/* ━━━ 10. PLANNER STRIP ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <FadeIn>
        <section style={{ background: '#0f0603', position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px',
            opacity: 0.03, pointerEvents: 'none',
          }} />
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'clamp(64px, 8vw, 100px) 24px', position: 'relative', zIndex: 1 }}>
            <div style={{ maxWidth: 600 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '4px 12px', borderRadius: 999,
                background: 'rgba(200,88,26,0.15)', border: '1px solid rgba(200,88,26,0.25)',
                color: '#c8581a', fontSize: 10, fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20,
              }}>
                For wedding planners
              </div>
              <h2 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.75rem, 4vw, 2.8rem)', fontWeight: 600,
                letterSpacing: '-0.026em', lineHeight: 1.1, color: '#f5e6d3', marginBottom: 24,
              }}>
                Manage every client wedding from one workspace.
              </h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  'Separate dashboard per client wedding',
                  'Coordinator role with view-only access',
                  'Activity feed to stay across all changes',
                ].map(perk => (
                  <li key={perk} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <span aria-hidden="true" style={{ color: '#c8581a', fontSize: 14, marginTop: 2, flexShrink: 0, lineHeight: 1.6 }}>→</span>
                    <span style={{ fontSize: 15, color: 'rgba(245,230,211,0.75)', lineHeight: 1.6 }}>{perk}</span>
                  </li>
                ))}
              </ul>
              <GlowButton
                style={{ borderRadius: 12, fontSize: 14, fontWeight: 600 }}
                onClick={() => { window.location.href = '/signup?role=planner' }}
              >
                Planner signup
              </GlowButton>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* ━━━ 11. CTA BAND ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <FadeIn>
        <section style={{ background: 'var(--accent-primary)', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
          <div aria-hidden="true" style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px',
            opacity: 0.07, pointerEvents: 'none', zIndex: 0,
          }} />
          {/* Rotating mandala SVG */}
          <div aria-hidden="true" style={{
            position: 'absolute', right: '-80px', bottom: '-80px',
            width: 320, height: 320,
            opacity: 0.07, pointerEvents: 'none', zIndex: 0,
          }}>
            <svg viewBox="0 0 320 320" style={{ animation: 'mandala-spin 40s linear infinite', width: '100%', height: '100%' }}>
              {Array.from({ length: 12 }, (_, i) => (
                <g key={i} transform={`rotate(${i * 30} 160 160)`}>
                  <ellipse cx="160" cy="60" rx="12" ry="30" fill="white" opacity="0.4" />
                  <circle cx="160" cy="160" r="4" fill="white" />
                </g>
              ))}
              <circle cx="160" cy="160" r="40" fill="none" stroke="white" strokeWidth="1.5" opacity="0.3" />
              <circle cx="160" cy="160" r="70" fill="none" stroke="white" strokeWidth="1" opacity="0.2" />
            </svg>
          </div>

          <div style={{ maxWidth: 680, margin: '0 auto', padding: 'clamp(72px, 10vw, 110px) 24px', position: 'relative', zIndex: 1 }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.2rem, 5.5vw, 3.75rem)', fontWeight: 600,
              letterSpacing: '-0.028em', lineHeight: 1.06, color: 'white', marginBottom: 24,
            }}>
              <em style={{ fontStyle: 'italic', color: '#fbbf24' }}>47 days.</em> Start now.
            </h2>
            <p style={{
              fontSize: 'clamp(14px, 2vw, 17px)', lineHeight: 1.75,
              color: 'rgba(255,255,255,0.8)', maxWidth: 460, margin: '0 auto 40px',
            }}>
              Every day closer is one less day to plan. Get your guests, budget, and ceremonies in order — for free.
            </p>
            {/* White-background GlowButton variant:
                Override background+color via inline style (inline wins over .glow-btn class).
                The ::before glow is white-on-white so we override it via a CSS class. */}
            <GlowButton
              className="glow-btn--inverted"
              style={{ borderRadius: 14, fontSize: 16, fontWeight: 600, padding: '14px 44px', background: 'white', color: 'var(--accent-primary)' }}
              onClick={() => { window.location.href = '/signup' }}
            >
              Create your wedding
            </GlowButton>
          </div>
        </section>
      </FadeIn>

      {/* ━━━ 12. FOOTER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-card)' }}>
        <div style={{
          maxWidth: 1100, margin: '0 auto', padding: '24px',
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <DiyaIcon size={15} style={{ color: 'var(--accent-primary)' }} />
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Vivaha</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>© 2025 Vivaha · Built for Indian weddings</p>
          <Link href="/signup?role=planner" style={{ fontSize: 12, color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 500 }}>
            For wedding planners
          </Link>
        </div>
      </footer>

    </div>
  )
}
