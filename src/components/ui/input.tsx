'use client'
import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/* ── Input ── */
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftAddon?: React.ReactNode
  leftElement?: React.ReactNode
  rightAddon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, leftAddon, leftElement, rightAddon, id, ...props }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    const hasLeft = leftAddon ?? leftElement
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}
          >
            {label}
            {props.required && <span className="text-[var(--danger)] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {hasLeft && (
            <div
              className="absolute left-3 flex items-center pointer-events-none"
              aria-hidden="true"
              style={{ color: 'var(--text-muted)' }}
            >
              {hasLeft}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-xl border bg-[var(--bg-card)] text-sm transition-colors',
              'placeholder:text-[var(--text-muted)] text-[var(--text-primary)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/25',
              'dark:focus:ring-[var(--accent-primary)]/45 focus:border-[var(--accent-primary)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'min-h-[44px] px-3',
              hasLeft && 'pl-9',
              rightAddon && 'pr-9',
              error
                ? 'border-[var(--danger)] focus:ring-[var(--danger)]/25'
                : 'border-[var(--border)]',
              className,
            )}
            style={{ fontFamily: 'var(--font-sans)' }}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          />
          {rightAddon && (
            <div className="absolute right-3 flex items-center pointer-events-none" style={{ color: 'var(--text-muted)' }}>
              {rightAddon}
            </div>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-xs" style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)' }} role="alert">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${inputId}-hint`} className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
            {hint}
          </p>
        )}
      </div>
    )
  },
)
Input.displayName = 'Input'

/* ── Textarea ── */
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}>
            {label}
            {props.required && <span className="text-[var(--danger)] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl border bg-[var(--bg-card)] px-3 py-2.5 text-sm transition-colors',
            'placeholder:text-[var(--text-muted)] text-[var(--text-primary)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/25',
            'dark:focus:ring-[var(--accent-primary)]/45 focus:border-[var(--accent-primary)]',
            'disabled:opacity-50 resize-y min-h-[80px]',
            error ? 'border-[var(--danger)]' : 'border-[var(--border)]',
            className,
          )}
          style={{ fontFamily: 'var(--font-sans)' }}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />
        {error && <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)' }} role="alert">{error}</p>}
        {!error && hint && <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>{hint}</p>}
      </div>
    )
  },
)
Textarea.displayName = 'Textarea'

/* ── Select ── */
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  options?: { value: string; label: string }[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, options, id, children, ...props }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}>
            {label}
            {props.required && <span className="text-[var(--danger)] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl border bg-[var(--bg-card)] px-3 text-sm transition-colors',
            'text-[var(--text-primary)] focus:outline-none focus:ring-2',
            'focus:ring-[var(--accent-primary)]/25 dark:focus:ring-[var(--accent-primary)]/45',
            'focus:border-[var(--accent-primary)] disabled:opacity-50',
            'min-h-[44px]',
            error ? 'border-[var(--danger)]' : 'border-[var(--border)]',
            className,
          )}
          style={{ fontFamily: 'var(--font-sans)' }}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        >
          {options
            ? options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)
            : children}
        </select>
        {error && <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)' }} role="alert">{error}</p>}
        {!error && hint && <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>{hint}</p>}
      </div>
    )
  },
)
Select.displayName = 'Select'
