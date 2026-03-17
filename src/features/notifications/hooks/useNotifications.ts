'use client'
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { notificationService } from '../services/notification.service'
import type { Notification } from '../types/notification.types'
import { NOTIFICATION_ICONS } from '../types/notification.types'

export function useNotifications(weddingId: string) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try { const data = await notificationService.getAll(weddingId); setNotifications(data) }
    catch { setNotifications([]) }
    finally { setIsLoading(false) }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const unreadCount = notifications.filter(n => !n.isRead).length

  const markRead = async (id: string) => {
    await notificationService.markRead(weddingId, id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }

  const markAllRead = async () => {
    await notificationService.markAllRead(weddingId)
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
  }

  /** Show a toast for a new in-app notification */
  const notify = (notification: Pick<Notification, 'type' | 'title' | 'body'>) => {
    const icon = NOTIFICATION_ICONS[notification.type]
    toast(`${icon} ${notification.title}`, { duration: 4000 })
  }

  return { notifications, isLoading, unreadCount, markRead, markAllRead, notify, refresh: fetch }
}
