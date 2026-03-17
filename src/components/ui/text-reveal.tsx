'use client'
/**
 * TextReveal — Magic UI inspired.
 * Words in a sentence reveal from masked to visible as the user scrolls.
 * Used on the landing page feature section headline.
 * Uses IntersectionObserver to trigger — no scroll listener cost.
 * Each word has a staggered delay, creating a typewriter-ish wave effect.
 */
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface TextRevealProps {
  text: string
  className?: string
  style?: React.CSSProperties
  threshold?: number
}

export function TextReveal({ text, className, style, threshold = 0.1 }: TextRevealProps) {
  const [revealed, setRevealed] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) { setRevealed(true); return }

    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setRevealed(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])

  const words = text.split(' ')

  return (
    <p ref={ref} className={cn('flex flex-wrap gap-x-2', className)} style={style} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          style={{
            display: 'inline-block',
            opacity: revealed ? 1 : 0,
            transform: revealed ? 'translateY(0)' : 'translateY(10px)',
            transition: `opacity 0.5s ease ${i * 45}ms, transform 0.5s ease ${i * 45}ms`,
            color: 'inherit',
          }}
        >
          {word}
        </span>
      ))}
    </p>
  )
}
