'use client'
/**
 * AnimatedGradientText — Magic UI inspired.
 * A text span that sweeps a warm terracotta→gold→terracotta gradient
 * across the heading text continuously.
 * Used on the Overview welcome card wedding name and landing hero.
 * Pure CSS — no JS runtime cost.
 */
import { cn } from '@/lib/utils'

interface AnimatedGradientTextProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function AnimatedGradientText({ children, className, style }: AnimatedGradientTextProps) {
  return (
    <>
      <span
        className={cn('inline-block bg-clip-text text-transparent', className)}
        style={{
          backgroundImage: 'linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 40%, var(--accent-primary) 70%, var(--accent-secondary) 100%)',
          backgroundSize: '200% auto',
          animation: 'gradient-sweep 4s linear infinite',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          ...style,
        }}
      >
        {children}
      </span>
      <style>{`
        @keyframes gradient-sweep {
          0%   { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-gradient-text] { animation: none !important; background-position: 0% center; }
        }
      `}</style>
    </>
  )
}
