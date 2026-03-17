'use client'
import React, { useRef, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Calendar, MapPin } from 'lucide-react'
import type { WeddingEvent } from '@/types/event.types'
import { EVENT_TYPE_LABELS } from '@/lib/constants'
import { daysUntil } from '@/lib/utils'

const EVENT_COLORS: Record<string, {
  band: string; bg: string; text: string; border: string
}> = {
  mehendi:   { band: '#16a34a', bg: 'rgba(22,163,74,0.08)',   text: '#166534', border: 'rgba(22,163,74,0.2)'   },
  haldi:     { band: '#ca8a04', bg: 'rgba(202,138,4,0.08)',   text: '#713f12', border: 'rgba(202,138,4,0.2)'   },
  sangeet:   { band: '#7c3aed', bg: 'rgba(124,58,237,0.08)',  text: '#4c1d95', border: 'rgba(124,58,237,0.2)'  },
  ceremony:  { band: '#c44320', bg: 'rgba(196,67,32,0.08)',   text: '#7c2d12', border: 'rgba(196,67,32,0.2)'   },
  reception: { band: '#1d4ed8', bg: 'rgba(29,78,216,0.08)',   text: '#1e3a8a', border: 'rgba(29,78,216,0.2)'   },
  custom:    { band: '#64748b', bg: 'rgba(100,116,139,0.08)', text: '#334155', border: 'rgba(100,116,139,0.2)' },
}

const MAX_SCALE  = 1.45
const MID_SCALE  = 1.18
const NEAR_SCALE = 1.06
const BASE_W     = 172

function getScale(distPx: number): number {
  if (distPx < 60)  return MAX_SCALE
  if (distPx < 130) return MID_SCALE  + (MAX_SCALE  - MID_SCALE)  * Math.max(0, (130 - distPx) / 70)
  if (distPx < 220) return NEAR_SCALE + (MID_SCALE  - NEAR_SCALE) * Math.max(0, (220 - distPx) / 90)
  return 1
}

interface CeremonyCardProps {
  event: WeddingEvent
  scale: number
  href: string
}

const CeremonyCard = React.memo(function CeremonyCard({ event, scale, href }: CeremonyCardProps) {
  const colors     = EVENT_COLORS[event.type] ?? EVENT_COLORS.custom
  const eDays      = daysUntil(event.date)
  const isImminent = eDays >= 0 && eDays <= 7
  const dateStr    = new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  const yearStr    = new Date(event.date).getFullYear().toString()

  return (
    <Link
      href={href}
      style={{
        flexShrink:      0,
        width:           BASE_W,
        borderRadius:    14,
        border:          `0.5px solid ${isImminent ? colors.border : 'var(--border)'}`,
        background:      'var(--bg-card)',
        overflow:        'hidden',
        display:         'block',
        textDecoration:  'none',
        transformOrigin: 'bottom center',
        transform:       `scale(${scale})`,
        zIndex:          scale > 1.3 ? 10 : scale > 1.05 ? 5 : 1,
        transition:      'transform 180ms cubic-bezier(0.34,1.2,0.64,1), box-shadow 180ms ease, border-color 180ms ease',
        boxShadow:       scale > 1.25 ? '0 12px 32px rgba(0,0,0,0.14)' : scale > 1.05 ? '0 4px 14px rgba(0,0,0,0.09)' : 'var(--shadow-sm)',
        willChange:      'transform',
      }}
      aria-label={`${event.name} — ${dateStr} ${yearStr}`}
    >
      <div style={{ height: 5, background: colors.band }} />
      <div style={{ padding: '14px 14px 12px' }}>
        <span style={{
          display: 'inline-block', fontFamily: 'var(--font-sans)', fontSize: 10,
          fontWeight: 600, letterSpacing: '0.04em', padding: '3px 9px',
          borderRadius: 20, marginBottom: 8, background: colors.bg, color: colors.text,
        }}>
          {EVENT_TYPE_LABELS[event.type] ?? event.type}
        </span>
        <p style={{
          fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600,
          letterSpacing: '-0.02em', lineHeight: 1.1, color: 'var(--text-primary)',
          marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {event.name}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Calendar style={{ width: 11, height: 11, color: 'var(--text-muted)', flexShrink: 0 }} aria-hidden />
            <span style={{
              fontFamily: 'var(--font-sans)', fontSize: 12, whiteSpace: 'nowrap',
              color: isImminent ? colors.band : 'var(--text-secondary)',
              fontWeight: isImminent ? 600 : 400,
            }}>
              {dateStr} · {yearStr}
            </span>
          </div>
          {event.time && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 11, flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {event.time}
              </span>
            </div>
          )}
          {event.venue && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <MapPin style={{ width: 11, height: 11, color: 'var(--text-muted)', flexShrink: 0 }} aria-hidden />
              <span style={{
                fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--text-muted)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120,
              }}>
                {event.venue}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
})

interface CeremonyRailProps {
  events: WeddingEvent[]
  base: string
}

export function CeremonyRail({ events, base }: CeremonyRailProps) {
  const railRef  = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const rafRef   = useRef<number | null>(null)
  const [scales, setScales]       = useState<number[]>(() => Array(events.length).fill(1))
  const [isTouchDevice, setTouch] = useState(false)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  useEffect(() => {
    setTouch(window.matchMedia('(hover: none)').matches)
  }, [])

  useEffect(() => {
    setScales(Array(events.length).fill(1))
  }, [events.length])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      const mx = e.clientX
      setScales(cardRefs.current.map(card => {
        if (!card) return 1
        const r = card.getBoundingClientRect()
        return getScale(Math.abs(mx - (r.left + r.width / 2)))
      }))
    })
  }, [isTouchDevice])

  const handleMouseLeave = useCallback(() => {
    if (isTouchDevice) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    setScales(Array(events.length).fill(1))
  }, [isTouchDevice, events.length])

  const handleCardTap = useCallback((idx: number) => {
    if (!isTouchDevice) return
    if (activeIdx === idx) {
      setActiveIdx(null)
      setScales(Array(events.length).fill(1))
    } else {
      setActiveIdx(idx)
      setScales(Array.from({ length: events.length }, (_, i) => getScale(Math.abs(i - idx) * 200)))
    }
  }, [isTouchDevice, activeIdx, events.length])

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }, [])

  if (events.length === 0) return null

  return (
    <div
      ref={railRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hide-scrollbar"
      style={{
        display: 'flex', gap: 14, alignItems: 'flex-end',
        overflowX: 'auto', paddingTop: 28, paddingBottom: 12,
        paddingLeft: 2, paddingRight: 2,
        scrollbarWidth: 'none', cursor: 'default',
      }}
      role="list"
      aria-label="Upcoming ceremonies"
    >
      {events.map((event, i) => (
        <div
          key={event.id}
          ref={el => { cardRefs.current[i] = el }}
          role="listitem"
          style={{ flexShrink: 0 }}
          onClick={() => handleCardTap(i)}
        >
          <CeremonyCard
            event={event}
            scale={scales[i] ?? 1}
            href={`${base}/events`}
          />
        </div>
      ))}
    </div>
  )
}
