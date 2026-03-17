'use client'
import { useState } from 'react'
import { Bell } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications'
import { NOTIFICATION_ICONS } from '../types/notification.types'

interface NotificationsBellProps {
  weddingId: string
}

export function NotificationsBell({ weddingId }: NotificationsBellProps) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications(weddingId)
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
        style={{ minWidth: 44, minHeight: 44, color: 'var(--text-secondary)', border: 'none', background: 'transparent', cursor: 'pointer' }}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            className="absolute top-2 right-2 flex items-center justify-center rounded-full text-[10px] font-bold"
            style={{ minWidth: 16, height: 16, background: 'var(--danger)', color: '#fff', fontSize: 9 }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-12 z-50 rounded-2xl border overflow-hidden animate-scale-in"
            style={{ width: 320, background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-lg)', maxHeight: 400, overflowY: 'auto' }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, color: 'var(--text-primary)' }}>Notifications</span>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs" style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-sans)', border: 'none', background: 'transparent', cursor: 'pointer' }}>
                  Mark all read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="py-10 text-center" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem' }}>
                <Bell className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div>
                {notifications.map(n => (
                  <button
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-hover)]"
                    style={{ border: 'none', background: n.isRead ? 'transparent' : 'color-mix(in srgb, var(--accent-primary) 4%, transparent)', cursor: 'pointer' }}
                  >
                    <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: 1 }}>{NOTIFICATION_ICONS[n.type]}</span>
                    <div className="flex-1 min-w-0">
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: n.isRead ? 400 : 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                        {n.title}
                      </p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{n.body}</p>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {!n.isRead && <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: 'var(--accent-primary)' }} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
