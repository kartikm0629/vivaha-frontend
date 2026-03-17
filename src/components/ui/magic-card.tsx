'use client'
/**
 * MagicCard — Magic UI inspired.
 * A card with a subtle radial gradient that follows the mouse cursor,
 * creating a "spotlight" effect on hover. The gradient is warm terracotta
 * so it fits the Vivaha palette. On touch devices it follows the touch
 * position via onTouchMove. Used on the Overview summary cards and feature cards.
 */
import { useRef, useCallback, ReactNode, CSSProperties } from 'react'
import { cn } from '@/lib/utils'

interface MagicCardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
  gradientColor?: string
  gradientSize?: number
  gradientOpacity?: number
  role?: string
  'aria-label'?: string
}

export function MagicCard({
  children,
  className,
  style,
  gradientColor = 'var(--accent-primary)',
  gradientSize = 220,
  gradientOpacity = 0.07,
  role,
  'aria-label': ariaLabel,
}: MagicCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const applyGradient = useCallback((x: number, y: number) => {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--mouse-x', `${x}px`)
    card.style.setProperty('--mouse-y', `${y}px`)
    card.style.setProperty('--gradient-opacity', '1')
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    applyGradient(e.clientX - rect.left, e.clientY - rect.top)
  }, [applyGradient])

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (!card) return
    const touch = e.touches[0]
    if (!touch) return
    const rect = card.getBoundingClientRect()
    applyGradient(touch.clientX - rect.left, touch.clientY - rect.top)
  }, [applyGradient])

  const handleLeave = useCallback(() => {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--gradient-opacity', '0')
  }, [])

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleLeave}
      className={cn('relative overflow-hidden', className)}
      role={role}
      aria-label={ariaLabel}
      style={{
        '--mouse-x': '50%',
        '--mouse-y': '50%',
        '--gradient-opacity': '0',
        '--gradient-color': gradientColor,
        '--gradient-size': `${gradientSize}px`,
        '--gradient-opacity-val': gradientOpacity,
        ...style,
      } as CSSProperties}
    >
      {/* Spotlight gradient */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
        style={{
          background: `radial-gradient(var(--gradient-size) circle at var(--mouse-x) var(--mouse-y), ${gradientColor}, transparent)`,
          opacity: `calc(var(--gradient-opacity) * ${gradientOpacity})`,
        }}
      />
      {children}
    </div>
  )
}
