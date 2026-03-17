'use client'
import { useState, useEffect, useCallback } from 'react'
import { AlertCircle, History } from 'lucide-react'
import { activityService } from '@/services/activity.service'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'
import type { ActivityLog } from '@/types/activity.types'
import { useParams } from 'next/navigation'

const PAGE_SIZE = 20

/* Group logs by relative date */
function groupByDate(logs: ActivityLog[]) {
  const today = new Date(); today.setHours(0,0,0,0)
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1)
  const groups: Record<string, ActivityLog[]> = {}
  logs.forEach(log => {
    const d = new Date(log.createdAt); d.setHours(0,0,0,0)
    let key: string
    if (d.getTime() === today.getTime()) key = 'Today'
    else if (d.getTime() === yesterday.getTime()) key = 'Yesterday'
    else key = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    if (!groups[key]) groups[key] = []
    groups[key].push(log)
  })
  return groups
}

export default function ActivityPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState(false)

  const load = useCallback(async (off: number, append = false) => {
    if (off === 0) setIsLoading(true); else setIsLoadingMore(true)
    setError(false)
    try {
      const data = await activityService.getAll(weddingId, { limit: PAGE_SIZE, offset: off })
      setHasMore(data.length === PAGE_SIZE)
      setLogs(prev => append ? [...prev, ...data] : data)
    } catch {
      setError(true)
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }, [weddingId])

  useEffect(() => { load(0) }, [load])

  const loadMore = () => { const n = offset + PAGE_SIZE; setOffset(n); load(n, true) }

  const grouped = groupByDate(logs)

  const retry = () => load(0)

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto animate-slide-up">

      {error && (
        <div className="flex items-center gap-3 rounded-xl p-3 mb-4"
          style={{ background: 'rgba(192,57,43,0.08)', borderLeft: '2px solid var(--danger)' }}>
          <AlertCircle className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--danger)' }} />
          <span className="flex-1" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', color: 'var(--danger)' }}>
            Failed to load activity — tap to retry
          </span>
          <button onClick={retry} style={{ color: 'var(--accent-primary)', fontSize: '0.82rem', fontWeight: 500, fontFamily: 'var(--font-sans)' }}>
            Retry
          </button>
        </div>
      )}

      <PageHeader
        title="Activity"
        subtitle="Every change by every team member, newest first"
        decoration={
          <svg viewBox="0 0 24 48" width="20" height="44" fill="none" style={{ color: 'var(--accent-primary)', marginTop: 4 }}>
            {[8, 20, 32, 44].map((y, i) => (
              <g key={y}>
                <circle cx="12" cy={y} r={i === 0 ? 5 : 4} fill="currentColor" opacity={1 - i * 0.18} />
                {i < 3 && <line x1="12" y1={y + (i === 0 ? 5 : 4)} x2="12" y2={y + 12 - 4} stroke="currentColor" strokeWidth="1.5" opacity={0.3} />}
              </g>
            ))}
          </svg>
        }
      />

      {isLoading ? (
        <div className="space-y-6">
          {[...Array(3)].map((_, g) => (
            <div key={g}>
              <div className="skeleton h-3 w-16 rounded mb-3" />
              <div className="relative border-l-2 border-[var(--border)] ml-4 pl-5 space-y-5">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[1.625rem] h-3 w-3 rounded-full skeleton" />
                    <div className="skeleton h-3.5 rounded mb-1.5" style={{ width: `${55 + i * 10}%` }} />
                    <div className="skeleton h-2.5 w-24 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<History className="h-8 w-8" />}
          title="No activity yet"
          description="Changes to guests, tasks, and budget will appear here."
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([dateLabel, dateLogs]) => (
            <div key={dateLabel}>
              {/* Date label */}
              <div className="flex items-center gap-3 mb-4">
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {dateLabel}
                </p>
                <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              </div>

              {/* Timeline */}
              <div className="relative border-l-2 border-[var(--border)] ml-4 pl-5 space-y-5">
                {dateLogs.map((log: ActivityLog, i: number) => (
                  <div key={log.id} className="relative animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
                    <div className="absolute -left-[1.625rem] h-3 w-3 rounded-full border-2 border-[var(--accent-primary)] bg-[var(--bg-card)] transition-transform hover:scale-125" />
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                      {log.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div
                        className="flex items-center justify-center rounded-full text-[9px] font-semibold flex-shrink-0"
                        style={{ width: 18, height: 18, background: 'var(--accent-muted)', color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)' }}
                        aria-hidden="true"
                      >
                        {log.userName?.slice(0,2).toUpperCase() || '??'}
                      </div>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {log.userName} · {new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button variant="secondary" onClick={loadMore} isLoading={isLoadingMore}>
                Load older activity
              </Button>
            </div>
          )}
          {!hasMore && logs.length >= PAGE_SIZE && (
            <p className="text-center text-xs py-4" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
              You&apos;ve reached the beginning
            </p>
          )}
        </div>
      )}
    </div>
  )
}
