'use client'
/**
 * SparklesText — Magic UI inspired.
 * Renders random sparkle SVGs around text on a timed cycle.
 * Used on the landing page hero headline and the Overview wedding name.
 * Each sparkle spawns at a random position, scales in, then fades out.
 * Respects prefers-reduced-motion by disabling the spawn cycle.
 */
import { useEffect, useState, useRef } from 'react'
import { cn } from '@/lib/utils'

interface Sparkle {
  id: string
  x: number
  y: number
  size: number
  opacity: number
  color: string
}

function generateSparkle(colors: string[]): Sparkle {
  return {
    id: Math.random().toString(36).slice(2),
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 10 + 8,
    opacity: Math.random() * 0.6 + 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }
}

interface SparklesTextProps {
  children: React.ReactNode
  colors?: string[]
  sparkleCount?: number
  className?: string
}

export function SparklesText({
  children,
  colors = ['var(--accent-primary)', 'var(--accent-secondary)', '#fce8d8'],
  sparkleCount = 3,
  className,
}: SparklesTextProps) {
  const [sparkles, setSparkles] = useState<Sparkle[]>([])
  const prefersReducedMotion = useRef(false)

  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion.current) return

    const spawn = () => {
      setSparkles(Array.from({ length: sparkleCount }, () => generateSparkle(colors)))
    }
    spawn()
    const id = setInterval(spawn, 1400)
    return () => clearInterval(id)
  }, [sparkleCount, colors])

  return (
    <span className={cn('relative inline-block', className)} aria-label={typeof children === 'string' ? children : undefined}>
      {sparkles.map(s => (
        <svg
          key={s.id}
          aria-hidden="true"
          viewBox="0 0 24 24"
          style={{
            position: 'absolute',
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            fill: s.color,
            opacity: s.opacity,
            pointerEvents: 'none',
            animation: 'sparkle-pop 1.4s ease-out forwards',
            zIndex: 10,
          }}
        >
          {/* 4-pointed star */}
          <path d="M12 0 L13.5 10.5 L24 12 L13.5 13.5 L12 24 L10.5 13.5 L0 12 L10.5 10.5 Z" />
        </svg>
      ))}
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
      <style>{`
        @keyframes sparkle-pop {
          0%   { transform: scale(0) rotate(0deg);   opacity: 0; }
          30%  { transform: scale(1.2) rotate(15deg); opacity: 1; }
          70%  { transform: scale(0.9) rotate(-5deg); opacity: 0.8; }
          100% { transform: scale(0) rotate(30deg);  opacity: 0; }
        }
      `}</style>
    </span>
  )
}
