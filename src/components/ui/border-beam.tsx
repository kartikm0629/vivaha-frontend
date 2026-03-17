'use client'
/**
 * BorderBeam — Magic UI inspired.
 * A rotating conic-gradient border that travels around the card edge.
 * Used on the hero countdown card on the Overview page and
 * the upcoming event card — makes them unmissable without being loud.
 *
 * Works via a pseudo-element technique using a rotating conic gradient.
 * The size, duration, and colors are all configurable.
 */
import { cn } from '@/lib/utils'
import { CSSProperties } from 'react'

interface BorderBeamProps {
  size?: number
  duration?: number
  colorFrom?: string
  colorTo?: string
  className?: string
  style?: CSSProperties
}

export function BorderBeam({
  size = 180,
  duration = 10,
  colorFrom = 'var(--accent-primary)',
  colorTo = 'var(--accent-secondary)',
  className,
  style,
}: BorderBeamProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 rounded-[inherit]', className)}
      style={{
        '--border-beam-size': `${size}px`,
        '--border-beam-from': colorFrom,
        '--border-beam-to': colorTo,
        '--border-beam-duration': `${duration}s`,
        padding: '1px',
        background: 'transparent',
        ...style,
      } as CSSProperties}
    >
      <span
        className="absolute inset-0 rounded-[inherit]"
        style={{
          background: `conic-gradient(from calc(var(--beam-angle, 0deg)), transparent 0deg, ${colorFrom} 60deg, ${colorTo} 120deg, transparent 180deg)`,
          animation: `border-beam-rotate ${duration}s linear infinite`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          padding: '1px',
        }}
      />
      <style>{`
        @keyframes border-beam-rotate {
          0%   { --beam-angle: 0deg; }
          100% { --beam-angle: 360deg; }
        }
        @property --beam-angle {
          syntax: '<angle>';
          inherits: false;
          initial-value: 0deg;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-border-beam] span { animation: none !important; }
        }
      `}</style>
    </span>
  )
}
