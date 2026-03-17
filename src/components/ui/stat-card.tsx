'use client'
import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { MagicCard } from '@/components/ui/magic-card'

const ACCENT_BORDERS: Record<string, string> = {
  accent:  'var(--accent-primary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger:  'var(--danger)',
  info:    'var(--info)',
  muted:   'var(--border-strong)',
}

const ACCENT_GRADIENT_COLORS: Record<string, string> = {
  accent:  'var(--accent-primary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger:  'var(--danger)',
  info:    'var(--info)',
  muted:   'var(--text-muted)',
}

interface StatCardProps {
  value: string | number
  label: string
  icon?: React.ReactNode
  iconBg?: string
  iconColor?: string
  href?: string
  size?: 'sm' | 'md' | 'hero'
  trend?: { value: string; up?: boolean }
  accent?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'muted'
}


function StatValue({ value, isHero, size }: { value: string | number; isHero: boolean; size: string }) {
  const str = String(value)
  const num = parseFloat(str.replace(/[^0-9.]/g, ''))
  const isNum = !isNaN(num) && str.trim() !== '—'
  const prefix = isNum ? str.slice(0, str.search(/[0-9]/) === -1 ? 0 : str.search(/[0-9]/)) : ''
  const suffix = isNum ? str.replace(/^[^0-9]*[\d,. ]+/, '') : ''
  const [display, setDisplay] = useState(0)
  const raf = useRef<number>(0)
  const reduced = useRef(false)

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!isNum) return
    if (reduced.current) { setDisplay(num); return }
    const start = performance.now()
    const duration = 650
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1)
      setDisplay(Math.round((1 - Math.pow(1 - p, 3)) * num))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [num, isNum])

  return (
    <p style={{
      fontFamily: 'var(--font-heading)',
      fontSize: isHero ? '2.5rem' : size === 'sm' ? '1.5rem' : '1.875rem',
      fontWeight: 600,
      letterSpacing: isHero ? '-0.03em' : '-0.02em',
      lineHeight: 1,
      color: 'var(--text-primary)',
      marginBottom: '0.3rem',
    }}>
      {isNum ? `${prefix}${display.toLocaleString('en-IN')}${suffix}` : value}
    </p>
  )
}

export function StatCard({
  value, label, icon, iconBg, iconColor,
  href, size = 'md', trend, accent = 'muted',
}: StatCardProps) {
  const isHero = size === 'hero'
  const borderColor = ACCENT_BORDERS[accent] ?? ACCENT_BORDERS.muted
  const gradientColor = ACCENT_GRADIENT_COLORS[accent] ?? ACCENT_GRADIENT_COLORS.muted

  const inner = (
    <MagicCard
      // Only add region role when NOT wrapped in a link — link text is sufficient otherwise
      role={href ? undefined : 'region'}
      aria-label={href ? undefined : label}
      className="rounded-2xl border transition-all hover:-translate-y-0.5 hover:shadow-md group w-full"
      style={{
        background: 'var(--bg-card)',
        borderColor: 'var(--border)',
        padding: size === 'sm' ? '0.875rem 1rem' : isHero ? '1.25rem 1.5rem' : '1.125rem 1.25rem',
        boxShadow: 'var(--shadow-sm)',
        borderTop: `2px solid ${borderColor}`,
        display: 'block',
      }}
      gradientColor={gradientColor}
      gradientOpacity={0.08}
    >
      {icon && (
        <div
          className="flex items-center justify-center mb-2.5 rounded-xl transition-transform group-hover:scale-105"
          style={{
            width: isHero ? 40 : 36,
            height: isHero ? 40 : 36,
            background: iconBg ?? 'var(--bg-muted)',
            color: iconColor ?? 'var(--accent-primary)',
          }}
        >
          {icon}
        </div>
      )}

      <StatValue value={value} isHero={isHero} size={size} />

      <p style={{
        fontFamily: 'var(--font-sans)',
        fontSize: isHero ? '0.8rem' : '0.75rem',
        color: 'var(--text-muted)',
        fontWeight: isHero ? 500 : 400,
        textTransform: isHero ? 'uppercase' : 'none',
        letterSpacing: isHero ? '0.06em' : 'normal',
      }}>
        {label}
      </p>

      {trend && (
        <p style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.7rem',
          color: trend.up ? 'var(--success)' : 'var(--danger)',
          marginTop: '0.25rem',
        }}>
          {trend.value}
        </p>
      )}
    </MagicCard>
  )

  return href ? <Link href={href} className="block" aria-label={label}>{inner}</Link> : inner
}
