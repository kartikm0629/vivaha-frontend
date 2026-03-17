'use client'
/**
 * NumberTicker — Magic UI inspired.
 * Animates a number counting up from 0 using Framer Motion's useSpring.
 * Replaces the custom useCountUp hook in StatCard with a polished spring physics version.
 * The spring feel (stiffness 80, damping 18) gives a satisfying elastic land.
 */
import { useEffect, useRef } from 'react'
import { useInView, useMotionValue, useSpring, animate } from 'framer-motion'

interface NumberTickerProps {
  value: number
  decimalPlaces?: number
  prefix?: string
  suffix?: string
  className?: string
  style?: React.CSSProperties
  locale?: string
}

export function NumberTicker({
  value,
  decimalPlaces = 0,
  prefix = '',
  suffix = '',
  className,
  style,
  locale = 'en-IN',
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionVal = useMotionValue(0)
  const spring = useSpring(motionVal, { stiffness: 80, damping: 18, mass: 0.8 })
  const isInView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' })

  useEffect(() => {
    if (isInView) {
      motionVal.set(value)
    }
  }, [isInView, motionVal, value])

  useEffect(() => {
    return spring.on('change', (latest) => {
      if (ref.current) {
        const formatted = decimalPlaces > 0
          ? latest.toFixed(decimalPlaces)
          : Math.round(latest).toLocaleString(locale)
        ref.current.textContent = `${prefix}${formatted}${suffix}`
      }
    })
  }, [spring, decimalPlaces, prefix, suffix, locale])

  return (
    <span
      ref={ref}
      className={className}
      style={style}
    >
      {prefix}0{suffix}
    </span>
  )
}
