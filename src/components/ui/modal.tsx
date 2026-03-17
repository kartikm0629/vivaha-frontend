'use client'
import { useEffect, useRef, useCallback, ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function lockBodyScroll() {
  const body = document.body
  const current = Number(body.dataset.scrollLockCount ?? '0')
  body.dataset.scrollLockCount = String(current + 1)
  body.style.overflow = 'hidden'
}

function unlockBodyScroll() {
  const body = document.body
  const current = Number(body.dataset.scrollLockCount ?? '0')
  const next = Math.max(current - 1, 0)
  if (next === 0) {
    delete body.dataset.scrollLockCount
    body.style.overflow = ''
    return
  }
  body.dataset.scrollLockCount = String(next)
}

export function Modal({ isOpen, onClose, title, description, children, size = 'md', className }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  /* Focus trap handler */
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key !== 'Tab') return

    const panel = panelRef.current
    if (!panel) return
    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS))
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus() }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return

    prevFocusRef.current = document.activeElement as HTMLElement
    lockBodyScroll()
    document.addEventListener('keydown', handleKeyDown)

    /* Auto-focus first focusable element inside modal */
    requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTORS)?.focus()
    })

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      unlockBodyScroll()
      /* Restore focus to the element that opened the modal */
      prevFocusRef.current?.focus()
    }
  }, [isOpen, handleKeyDown])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel — bottom-sheet on mobile (≤640px), centered dialog on sm+ */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby={description ? 'modal-desc' : undefined}
        className={cn(
          /* Mobile: full-width bottom-sheet with rounded top corners */
          'relative w-full rounded-t-2xl sm:rounded-2xl',
          'bg-[var(--bg-surface)] shadow-modal',
          'animate-slide-up sm:animate-scale-in',
          /* Desktop: constrained width */
          'sm:mx-4',
          sizeMap[size],
          className,
        )}
      >
        {/* Drag handle — mobile only */}
        <div className="modal-drag-handle sm:hidden mt-3 mb-1" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--border)] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="modal-title"
              className="font-display text-xl font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {title}
            </h2>
            {description && (
              <p id="modal-desc" className="mt-0.5 text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="ml-4 flex shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-[var(--bg-hover)]"
            style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 pt-5 pb-[calc(1.25rem+var(--safe-area-bottom))] sm:px-6 sm:pb-5 overflow-y-auto max-h-[75vh] sm:max-h-[80vh]">
          {children}
        </div>
      </div>
    </div>
  )
}
