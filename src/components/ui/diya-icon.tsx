import { type SVGProps } from 'react'

/**
 * DiyaIcon — custom oil-lamp SVG mark for Vivaha.
 * Replaces the generic Lucide Heart icon as the brand symbol.
 * Designed to work at 16px–40px, uses currentColor so it
 * inherits any parent colour (incl. CSS vars).
 *
 * Shape language: shallow bowl, two curled wicks, teardrop flame.
 * Pure paths — no fills that fight dark mode.
 */
export function DiyaIcon({
  size = 18,
  className,
  style,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
      {...props}
    >
      {/* Flame — teardrop shape */}
      <path d="M12 2 C11 4 9.5 5.5 9.5 7 C9.5 8.65 10.6 10 12 10 C13.4 10 14.5 8.65 14.5 7 C14.5 5.5 13 4 12 2Z" strokeWidth="1.2" />

      {/* Wick */}
      <line x1="12" y1="10" x2="12" y2="12.5" strokeWidth="1.4" />

      {/* Diya bowl — shallow curved vessel */}
      <path d="M6 13 Q6 11.5 12 11.5 Q18 11.5 18 13" strokeWidth="1.5" />
      <path d="M6 13 Q5.5 16.5 12 17 Q18.5 16.5 18 13" strokeWidth="1.5" />

      {/* Left wick curl */}
      <path d="M8.5 13 Q7.5 12.5 7 11.5" strokeWidth="1" />

      {/* Right wick curl */}
      <path d="M15.5 13 Q16.5 12.5 17 11.5" strokeWidth="1" />

      {/* Base of lamp */}
      <path d="M8.5 17 Q8 18.5 12 19 Q16 18.5 15.5 17" strokeWidth="1.2" />
    </svg>
  )
}
