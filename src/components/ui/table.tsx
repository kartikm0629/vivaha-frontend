'use client'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface Column<T> {
  key: string
  header: string
  render?: (item: T) => ReactNode
  cell?: (item: T) => ReactNode
  className?: string
  headerClassName?: string
}

interface TableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor?: (item: T) => string
  isLoading?: boolean
  emptyMessage?: string
  onRowClick?: (item: T) => void
  className?: string
  'aria-label'?: string
  'aria-busy'?: boolean
}

export function Table<T extends object>({
  data,
  columns,
  keyExtractor,
  isLoading,
  emptyMessage = 'No data found',
  onRowClick,
  className,
  'aria-label': ariaLabel,
  'aria-busy': ariaBusy,
}: TableProps<T>) {
  const busy = ariaBusy ?? isLoading

  if (isLoading) {
    return (
      <div role="status" aria-busy="true" aria-label={ariaLabel ?? 'Loading data'}>
        <table className={cn('w-full text-sm', className)}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={cn('px-4 py-3 text-left font-medium', col.headerClassName)}
                  style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                {columns.map(col => (
                  <td key={col.key} className={cn('px-4 py-3', col.className)}>
                    <div className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 30}%` }} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <span className="sr-only">Loading, please wait…</span>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="py-12 text-center" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem' }}>
        {emptyMessage}
      </div>
    )
  }

  return (
    <div role="region" aria-label={ariaLabel} aria-busy={busy ?? undefined} className="w-full overflow-x-auto">
      <table className={cn('w-full text-sm', className)}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                className={cn('px-4 py-3 text-left font-medium whitespace-nowrap', col.headerClassName)}
                style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'var(--bg-muted)' }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, idx) => {
            const key = keyExtractor ? keyExtractor(item) : String(idx)
            return (
              <tr
                key={key}
                onClick={onRowClick ? () => onRowClick(item) : undefined}
                className={cn(
                  'transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-[var(--bg-hover)] focus-within:bg-[var(--bg-hover)]',
                )}
                style={{ borderBottom: idx < data.length - 1 ? '1px solid var(--border)' : 'none' }}
                tabIndex={onRowClick ? 0 : undefined}
                role={onRowClick ? 'button' : undefined}
                onKeyDown={onRowClick ? e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onRowClick(item)
                  }
                } : undefined}
              >
                {columns.map(col => {
                  const renderer = col.render ?? col.cell
                  return (
                    <td
                      key={col.key}
                      className={cn('px-4 py-3 align-middle', col.className)}
                      style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-primary)' }}
                    >
                      {renderer ? renderer(item) : String((item as Record<string, unknown>)[col.key] ?? '—')}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
