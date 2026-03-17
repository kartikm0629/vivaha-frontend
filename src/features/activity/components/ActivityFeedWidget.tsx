'use client'
import Link from 'next/link'
import {
  Activity, ArrowRight, Users, Wallet, CreditCard, CheckSquare,
  List, Mail, UserPlus, Calendar, BedDouble, Gift, Heart, Edit2,
} from 'lucide-react'
import { useActivityFeed } from '../hooks/useActivityFeed'
import type { ActivityLog, ActivityAction } from '@/types/activity.types'

/* Map every action to a Lucide icon component — no emoji */
const ACTION_ICONS: Record<ActivityAction, React.ElementType> = {
  guest_added:          Users,
  guest_updated:        Users,
  guest_removed:        Users,
  budget_updated:       Wallet,
  expense_added:        CreditCard,
  task_completed:       CheckSquare,
  task_added:           List,
  member_invited:       Mail,
  member_joined:        UserPlus,
  event_added:          Calendar,
  event_updated:        Calendar,
  accommodation_added:  BedDouble,
  shagun_added:         Gift,
  wedding_created:      Heart,
  wedding_updated:      Edit2,
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

interface Props {
  weddingId: string
  basePath?: string   // '/dashboard' for couple, '/planner' for planner
  limit?: number
}

export function ActivityFeedWidget({ weddingId, basePath = '/dashboard', limit = 6 }: Props) {
  const { logs, isLoading } = useActivityFeed(weddingId, limit)

  return (
    <div
      className="rounded-2xl border"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Recent activity
          </span>
        </div>
        <Link
          href={`${basePath}/${weddingId}/activity`}
          className="flex items-center gap-1 text-xs hover:underline"
          style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)', textDecoration: 'none' }}
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="divide-y" style={{ '--tw-divide-opacity': 1 } as React.CSSProperties}>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="skeleton w-7 h-7 rounded-full flex-shrink-0" />
              <div className="flex-1">
                <div className="skeleton h-3.5 w-3/4 rounded mb-1.5" />
                <div className="skeleton h-2.5 w-1/3 rounded" />
              </div>
            </div>
          ))
        ) : logs.length === 0 ? (
          <div className="py-8 text-center" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.8rem' }}>
            <Activity className="h-6 w-6 mx-auto mb-2 opacity-30" />
            No activity yet
          </div>
        ) : (
          logs.map((log) => {
            const Icon = ACTION_ICONS[log.action] ?? Activity
            return (
              <div key={log.id} className="flex items-start gap-3 px-4 py-3 hover:bg-[var(--bg-hover)] transition-colors">
                <div
                  className="flex items-center justify-center rounded-full flex-shrink-0 mt-0.5"
                  style={{ width: 28, height: 28, background: 'var(--bg-muted)', border: '1px solid var(--border)' }}
                  aria-hidden="true"
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {log.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div
                      className="flex items-center justify-center rounded-full text-[9px] font-semibold"
                      style={{ width: 16, height: 16, background: 'var(--bg-hover)', color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)', flexShrink: 0 }}
                    >
                      {log.userName?.slice(0, 2).toUpperCase() ?? '?'}
                    </div>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {log.userName} · {timeAgo(log.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
