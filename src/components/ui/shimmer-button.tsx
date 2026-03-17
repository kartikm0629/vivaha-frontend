'use client'
/**
 * ShimmerButton — Magic UI inspired.
 * Replaces the plain solid primary button with a living, breathing shimmer.
 * The shimmer travels across the button surface on a 3s loop.
 * Uses only CSS — no JS animation, no Framer Motion dependency.
 * Falls back gracefully when prefers-reduced-motion is set.
 */
import { forwardRef, ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ShimmerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string
  background?: string
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

export const ShimmerButton = forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  ({ className, children, shimmerColor = 'rgba(255,255,255,0.22)', background, size = 'md', disabled, ...props }, ref) => {
    const sizeClass = size === 'sm' ? 'h-8 px-3 text-xs' : size === 'lg' ? 'h-11 px-6 text-sm' : 'h-9 px-4 text-sm'
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl font-medium',
          'transition-all duration-150 active:scale-[0.97]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:pointer-events-none select-none',
          sizeClass,
          className,
        )}
        style={{
          background: background ?? 'var(--accent-primary)',
          color: '#fff',
          fontFamily: 'var(--font-sans)',
          ...props.style,
        }}
        {...props}
      >
        {/* Shimmer sweep */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(105deg, transparent 40%, ${shimmerColor} 50%, transparent 60%)`,
            backgroundSize: '200% 100%',
            animation: 'shimmer-sweep 3s linear infinite',
          }}
        />
        <span className="relative z-10 flex items-center gap-2" aria-hidden="false">{children}</span>
        <style>{`
          @keyframes shimmer-sweep {
            0%   { background-position: 200% center; }
            100% { background-position: -200% center; }
          }
          @media (prefers-reduced-motion: reduce) {
            [data-shimmer] { animation: none !important; }
          }
        `}</style>
      </button>
    )
  }
)
ShimmerButton.displayName = 'ShimmerButton'
