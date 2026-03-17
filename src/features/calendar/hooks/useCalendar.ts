'use client'
import { useState, useMemo } from 'react'
import type { CalendarEvent, CalendarDay, CalendarView } from '../types/calendar.types'

const EVENT_COLORS: Record<string, string> = {
  mehendi:   '#16a34a', haldi: '#ca8a04', sangeet: '#7c3aed',
  ceremony:  '#c44320', reception: '#1d4ed8', custom: '#64748b',
  task:      'var(--accent-primary)', reminder: 'var(--warning)',
}

function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = []
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  // pad start
  for (let i = first.getDay(); i > 0; i--) {
    days.push(new Date(year, month, 1 - i))
  }
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(year, month, d))
  }
  // pad end to complete grid row
  while (days.length % 7 !== 0) {
    days.push(new Date(year, month + 1, days.length - last.getDate() - first.getDay() + 1))
  }
  return days
}

export function useCalendar(events: CalendarEvent[]) {
  const today = useMemo(() => new Date(), [])
  const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [view, setView] = useState<CalendarView>('month')

  const days = useMemo((): CalendarDay[] => {
    const dates = getDaysInMonth(current.year, current.month)
    const todayStr = today.toISOString().slice(0, 10)
    return dates.map(d => {
      const dateStr = d.toISOString().slice(0, 10)
      return {
        date: dateStr,
        events: events.filter(e => e.date.slice(0, 10) === dateStr),
        isToday: dateStr === todayStr,
        isCurrentMonth: d.getMonth() === current.month,
      }
    })
  }, [current, events, today])

  const prevMonth = () => setCurrent(c => {
    if (c.month === 0) return { year: c.year - 1, month: 11 }
    return { year: c.year, month: c.month - 1 }
  })
  const nextMonth = () => setCurrent(c => {
    if (c.month === 11) return { year: c.year + 1, month: 0 }
    return { year: c.year, month: c.month + 1 }
  })
  const goToToday = () => setCurrent({ year: today.getFullYear(), month: today.getMonth() })

  const upcomingEvents = useMemo(() =>
    events
      .filter(e => new Date(e.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 10),
    [events, today]
  )

  return { days, current, view, setView, prevMonth, nextMonth, goToToday, upcomingEvents, EVENT_COLORS }
}

/** Converts WeddingEvent[] to CalendarEvent[] */
export function toCalendarEvents(weddingEvents: {id: string; name: string; date: string; time?: string; venue?: string; type: string}[], weddingId: string, weddingName?: string): CalendarEvent[] {
  return weddingEvents.map(e => ({
    id: e.id,
    title: e.name,
    date: e.date,
    time: e.time,
    venue: e.venue,
    weddingId,
    weddingName,
    type: e.type,
    color: ({ mehendi:'#16a34a', haldi:'#ca8a04', sangeet:'#7c3aed', ceremony:'#c44320', reception:'#1d4ed8' } as Record<string, string>)[e.type] ?? '#64748b',
  }))
}
