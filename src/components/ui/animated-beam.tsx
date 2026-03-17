'use client'
/**
 * AnimatedBeam — Magic UI inspired.
 * Draws an SVG curved beam between two elements with a travelling dot.
 * Used on the Overview page to connect the countdown card to the wedding date —
 * a visual "thread" from now to the big day.
 * The dot travels the path in a 3s loop, breathing life into the connection.
 */
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface AnimatedBeamProps {
  containerRef: React.RefObject<HTMLElement>
  fromRef: React.RefObject<HTMLElement>
  toRef: React.RefObject<HTMLElement>
  curvature?: number
  dotColor?: string
  beamColor?: string
  duration?: number
  className?: string
  reverse?: boolean
}

export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 60,
  dotColor = 'var(--accent-primary)',
  beamColor,
  duration = 3,
  className,
  reverse = false,
}: AnimatedBeamProps) {
  const id = useId()
  const [path, setPath] = useState('')
  const [length, setLength] = useState(0)
  const pathRef = useRef<SVGPathElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const update = () => {
      if (!containerRef.current || !fromRef.current || !toRef.current) return
      const container = containerRef.current.getBoundingClientRect()
      const from = fromRef.current.getBoundingClientRect()
      const to = toRef.current.getBoundingClientRect()

      const x1 = from.left + from.width / 2 - container.left
      const y1 = from.top + from.height / 2 - container.top
      const x2 = to.left + to.width / 2 - container.left
      const y2 = to.top + to.height / 2 - container.top

      const cx = (x1 + x2) / 2
      const cy = Math.min(y1, y2) - curvature

      const d = `M ${x1},${y1} Q ${cx},${cy} ${x2},${y2}`
      setPath(d)
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [containerRef, fromRef, toRef, curvature])

  useEffect(() => {
    if (pathRef.current) {
      setLength(pathRef.current.getTotalLength())
    }
  }, [path])

  if (!path) return null

  const gradientId = `beam-gradient-${id.replace(/:/g, '')}`
  const filterId = `beam-glow-${id.replace(/:/g, '')}`

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0', className)}
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0" />
          <stop offset="50%" stopColor="var(--accent-primary)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0" />
        </linearGradient>
        <filter id={filterId}>
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Static beam trail */}
      <path
        d={path}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Animated travelling dot */}
      {length > 0 && (
        <circle r="3" fill={dotColor} filter={`url(#${filterId})`} opacity="0.9">
          <animateMotion
            dur={`${duration}s`}
            repeatCount="indefinite"
            path={path}
          />
        </circle>
      )}

      {/* Invisible path for length measurement */}
      <path ref={pathRef} d={path} fill="none" stroke="none" />
    </svg>
  )
}
