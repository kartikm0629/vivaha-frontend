import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
  fullPage?: boolean
}

const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }

export function Loader({ size = 'md', label, className, fullPage }: LoaderProps) {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center gap-3',
      fullPage && 'fixed inset-0 bg-[var(--bg-primary)]/80 z-50',
      className
    )}>
      <Loader2 className={cn('animate-spin text-[var(--accent-primary)]', sizes[size])} />
      {label && <p className="text-sm text-[var(--text-muted)]">{label}</p>}
    </div>
  )
}
