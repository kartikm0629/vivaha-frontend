export interface CalendarEvent {
  id: string
  title: string
  date: string       // ISO date string
  time?: string
  venue?: string
  weddingId: string
  weddingName?: string
  type: string       // ceremony type or 'task' | 'reminder'
  color: string      // hex or CSS var
}

export interface CalendarDay {
  date: string
  events: CalendarEvent[]
  isToday: boolean
  isCurrentMonth: boolean
}

export type CalendarView = 'month' | 'week' | 'agenda'
