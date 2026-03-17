'use client'
import { forwardRef, ButtonHTMLAttributes } from 'react'
import { Loader2 } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium',
    'transition-all duration-150 focus-visible:outline-none focus-visible:ring-2',
    'focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none select-none',
    'font-sans',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: [
          'bg-[var(--accent-primary)] text-white',
          'hover:bg-[var(--accent-hover)] active:scale-[0.97]',
          'shadow-sm hover:shadow',
        ].join(' '),
        secondary: [
          'bg-[var(--bg-muted)] text-[var(--text-primary)]',
          'border border-[var(--border)] hover:bg-[var(--bg-hover)]',
          'active:scale-[0.97]',
        ].join(' '),
        outline: [
          'border border-[var(--border)] text-[var(--text-primary)]',
          'bg-transparent hover:bg-[var(--bg-hover)]',
          'active:scale-[0.97]',
        ].join(' '),
        ghost: [
          'bg-transparent text-[var(--text-secondary)]',
          'hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]',
          'active:scale-[0.97]',
        ].join(' '),
        danger: [
          'bg-[var(--danger)] text-white',
          'hover:opacity-90 active:scale-[0.97]',
          'shadow-sm',
        ].join(' '),
      },
      size: {
        sm:   'h-8  px-3   text-xs  min-w-[2rem]',
        md:   'h-9  px-4   text-sm  min-w-[2.25rem]',
        lg:   'h-11 px-6   text-sm  min-w-[2.75rem]',
        icon: 'h-9  w-9    text-sm  shrink-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(buttonVariants({ variant, size }), className)}
      style={{ fontFamily: 'var(--font-sans)' }}
      {...props}
    >
      {isLoading
        ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        : leftIcon && <span aria-hidden="true">{leftIcon}</span>}
      {children}
      {!isLoading && rightIcon && <span aria-hidden="true">{rightIcon}</span>}
    </button>
  ),
)

Button.displayName = 'Button'
