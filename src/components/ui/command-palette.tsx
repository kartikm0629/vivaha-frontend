'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search, LayoutDashboard, Users, Wallet, CheckSquare,
  Calendar, Gift, BedDouble, UserCog, Activity, Plus,
  ArrowRight, Command, X, Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface CommandItem {
  id: string
  label: string
  description?: string
  icon: React.ElementType
  action: () => void
  category: 'navigate' | 'action'
  keywords?: string[]
}

interface Props {
  weddingId: string
  isOpen: boolean
  onClose: () => void
  onOpenModal?: (type: 'guest' | 'task' | 'event' | 'expense' | 'shagun' | 'accommodation' | 'member') => void
}

export function CommandPalette({ weddingId, isOpen, onClose, onOpenModal }: Props) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const base = `/dashboard/${weddingId}`

  const nav = useCallback((path: string) => { router.push(path); onClose() }, [router, onClose])

  // Scroll lock (ref-counted, shared with modals/drawers)
  useEffect(() => {
    if (!isOpen) return
    const body = document.body
    const current = Number(body.dataset.scrollLockCount ?? '0')
    body.dataset.scrollLockCount = String(current + 1)
    body.style.overflow = 'hidden'
    return () => {
      const c = Number(body.dataset.scrollLockCount ?? '0')
      const next = Math.max(c - 1, 0)
      if (next === 0) {
        delete body.dataset.scrollLockCount
        body.style.overflow = ''
        return
      }
      body.dataset.scrollLockCount = String(next)
    }
  }, [isOpen])

  const items: CommandItem[] = [
    { id: 'overview',       label: 'Overview',         icon: LayoutDashboard, action: () => nav(base),                      category: 'navigate', keywords: ['home', 'dashboard'] },
    { id: 'guests',         label: 'Guests',           icon: Users,           action: () => nav(`${base}/guests`),           category: 'navigate', keywords: ['rsvp', 'invite', 'people'] },
    { id: 'budget',         label: 'Budget',           icon: Wallet,          action: () => nav(`${base}/budget`),           category: 'navigate', keywords: ['expenses', 'money', 'spend'] },
    { id: 'tasks',          label: 'Tasks',            icon: CheckSquare,     action: () => nav(`${base}/tasks`),            category: 'navigate', keywords: ['checklist', 'todo'] },
    { id: 'events',         label: 'Events',           icon: Calendar,        action: () => nav(`${base}/events`),           category: 'navigate', keywords: ['ceremony', 'sangeet', 'mehendi', 'haldi', 'reception'] },
    { id: 'shagun',         label: 'Shagun',           icon: Gift,            action: () => nav(`${base}/shagun`),           category: 'navigate', keywords: ['gifts', 'cash', 'envelope'] },
    { id: 'accommodation',  label: 'Accommodation',    icon: BedDouble,       action: () => nav(`${base}/accommodation`),    category: 'navigate', keywords: ['hotel', 'room', 'stay', 'guest house'] },
    { id: 'members',        label: 'Members',          icon: UserCog,         action: () => nav(`${base}/members`),          category: 'navigate', keywords: ['team', 'planner', 'family', 'invite'] },
    { id: 'activity',       label: 'Activity',         icon: Activity,        action: () => nav(`${base}/activity`),         category: 'navigate', keywords: ['log', 'history', 'feed'] },
    { id: 'vendors',         label: 'Vendors',          icon: Building2,       action: () => nav(`${base}/vendors`),          category: 'navigate', keywords: ['caterer', 'photographer', 'decorator', 'vendor'] },
    { id: 'add-guest',      label: 'Add guest',        icon: Plus,            action: () => { onOpenModal?.('guest');        onClose() }, category: 'action', keywords: ['new guest', 'invite guest'] },
    { id: 'add-task',       label: 'Add task',         icon: Plus,            action: () => { onOpenModal?.('task');         onClose() }, category: 'action', keywords: ['new task', 'create task', 'todo'] },
    { id: 'add-event',      label: 'Add event',        icon: Plus,            action: () => { onOpenModal?.('event');        onClose() }, category: 'action', keywords: ['new event', 'ceremony', 'sangeet'] },
    { id: 'add-expense',    label: 'Add expense',      icon: Plus,            action: () => { onOpenModal?.('expense');      onClose() }, category: 'action', keywords: ['new expense', 'vendor', 'payment'] },
    { id: 'record-shagun',  label: 'Record shagun',    icon: Plus,            action: () => { onOpenModal?.('shagun');       onClose() }, category: 'action', keywords: ['new shagun', 'gift', 'cash'] },
    { id: 'assign-room',    label: 'Assign room',      icon: Plus,            action: () => { onOpenModal?.('accommodation'); onClose() }, category: 'action', keywords: ['hotel', 'checkin'] },
    { id: 'invite-member',  label: 'Invite member',    icon: Plus,            action: () => { onOpenModal?.('member');       onClose() }, category: 'action', keywords: ['team', 'planner', 'family'] },
    { id: 'add-vendor',      label: 'Add vendor',       icon: Plus,            action: () => { onOpenModal?.('vendors' as Parameters<typeof onOpenModal>[0]); onClose() }, category: 'action', keywords: ['caterer', 'vendor', 'photographer'] },
  ]

  const q = query.toLowerCase().trim()
  const filtered = q
    ? items.filter(item =>
        item.label.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.keywords?.some(k => k.includes(q))
      )
    : items

  // Reset active index when results change
  useEffect(() => setActiveIdx(0), [query])

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setActiveIdx(0)
    }
  }, [isOpen])

  // Keyboard nav
  useEffect(() => {
    if (!isOpen) return
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && filtered[activeIdx]) { filtered[activeIdx].action() }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [isOpen, filtered, activeIdx, onClose])

  if (!isOpen) return null

  const navItems    = filtered.filter(i => i.category === 'navigate')
  const actionItems = filtered.filter(i => i.category === 'action')

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4" role="presentation">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />

      {/* Palette */}
      <div
        className="relative w-full max-w-xl rounded-2xl border overflow-hidden animate-slide-up"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-modal)' }}
        role="dialog"
        aria-label="Command palette"
        aria-modal="true"
      >
        {/* Search row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, add guests, record shagun…"
            className="flex-1 bg-transparent border-none outline-none text-sm"
            style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
            aria-label="Command search"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-listbox"
            aria-autocomplete="list"
          />
          <div className="flex items-center gap-1 flex-shrink-0">
            <kbd style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', padding: '2px 5px', borderRadius: 4, border: '1px solid var(--border)', color: 'var(--text-muted)', background: 'var(--bg-muted)' }}>esc</kbd>
          </div>
        </div>

        {/* Results */}
        <div className="hide-scrollbar max-h-[60vh] overflow-y-auto py-2" role="listbox" id="command-palette-listbox">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
              No results for &ldquo;{query}&rdquo;
            </p>
          ) : (
            <>
              {navItems.length > 0 && (
                <div role="group" aria-label="Navigate to section">
                  <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }} aria-hidden="true">Go to</p>
                  {navItems.map((item, i) => {
                    const globalIdx = filtered.indexOf(item)
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        onClick={item.action}
                        onMouseEnter={() => setActiveIdx(globalIdx)}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                          activeIdx === globalIdx ? 'bg-[var(--bg-hover)]' : 'hover:bg-[var(--bg-hover)]'
                        )}
                        role="option"
                        aria-selected={activeIdx === globalIdx}
                      >
                        <div className="flex items-center justify-center rounded-lg flex-shrink-0"
                          style={{ width: 30, height: 30, background: 'var(--accent-muted)', color: 'var(--accent-primary)' }}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-primary)', flex: 1 }}>{item.label}</span>
                        {activeIdx === globalIdx && <ArrowRight className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />}
                      </button>
                    )
                  })}
                </div>
              )}

              {actionItems.length > 0 && (
                <div role="group" aria-label="Quick add actions">
                  {navItems.length > 0 && <div className="h-px mx-4 my-1.5" style={{ background: 'var(--border)' }} />}
                  <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }} aria-hidden="true">Quick add</p>
                  {actionItems.map(item => {
                    const globalIdx = filtered.indexOf(item)
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        onClick={item.action}
                        onMouseEnter={() => setActiveIdx(globalIdx)}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                          activeIdx === globalIdx ? 'bg-[var(--bg-hover)]' : 'hover:bg-[var(--bg-hover)]'
                        )}
                        role="option"
                        aria-selected={activeIdx === globalIdx}
                      >
                        <div className="flex items-center justify-center rounded-lg flex-shrink-0"
                          style={{ width: 30, height: 30, background: 'var(--bg-muted)', color: 'var(--text-muted)' }}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-primary)', flex: 1 }}>{item.label}</span>
                        {activeIdx === globalIdx && <ArrowRight className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />}
                      </button>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer hint */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-t" style={{ borderColor: 'var(--border)', background: 'var(--bg-muted)' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--text-muted)' }}>
            <kbd style={{ padding: '1px 4px', borderRadius: 3, border: '1px solid var(--border)', marginRight: 3 }}>↑↓</kbd>navigate
          </span>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--text-muted)' }}>
            <kbd style={{ padding: '1px 4px', borderRadius: 3, border: '1px solid var(--border)', marginRight: 3 }}>↵</kbd>open
          </span>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--text-muted)' }}>
            <kbd style={{ padding: '1px 4px', borderRadius: 3, border: '1px solid var(--border)', marginRight: 3 }}>esc</kbd>close
          </span>
        </div>
      </div>
    </div>
  )
}
