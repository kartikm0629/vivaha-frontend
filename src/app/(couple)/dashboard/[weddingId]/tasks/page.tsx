'use client'
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Plus, Check, Circle, Clock, Trash2, CheckSquare, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTasks } from '@/hooks/useTasks'
import { useWeddingContext } from '@/context/WeddingContext'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'
import { TaskFormModal } from '@/components/tasks/TaskFormModal'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useModalContext } from '@/context/ModalContext'
import { cn } from '@/lib/utils'
import type { Task, TaskPriority, TaskStatus } from '@/types/task.types'
import type { CreateTaskPayload } from '@/types/task.types'
import { useParams } from 'next/navigation'


const PHASES = [
  { id: 'all',       label: 'All tasks',          min: -Infinity, max: Infinity },
  { id: 'big_three', label: 'Lock the big three', min: 270,       max: Infinity },
  { id: 'vendors',   label: 'Sort vendors',       min: 180,       max: 269     },
  { id: 'guests',    label: 'Guests & invites',   min: 90,        max: 179     },
  { id: 'finalise',  label: 'Finalise everything',min: 30,        max: 89      },
  { id: 'sprint',    label: 'Final sprint',       min: -Infinity, max: 29      },
]
const STATUS_TABS: { value: TaskStatus | 'all' | 'mine' | 'partner'; label: string }[] = [
  { value: 'all',         label: 'All'         },
  { value: 'mine',        label: 'Mine'        },
  { value: 'partner',     label: "Partner's"   },
  { value: 'pending',     label: 'Pending'     },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed',   label: 'Completed'   },
]

/* ── Task check circle with bounce animation ── */
const TaskCheckCircle = React.memo(function TaskCheckCircle({ status }: { status: TaskStatus }) {
  const [animate, setAnimate] = useState(false)
  const prev = useRef(status)

  useEffect(() => {
    if (status === 'completed' && prev.current !== 'completed') {
      setAnimate(true)
      setTimeout(() => setAnimate(false), 500)
    }
    prev.current = status
  }, [status])

  const style = status === 'completed'
    ? { background: 'var(--success)', borderColor: 'var(--success)', color: '#fff' }
    : status === 'in_progress'
    ? { background: 'transparent', borderColor: 'var(--warning)', color: 'var(--warning)' }
    : { background: 'transparent', borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }

  return (
    <span
      className={cn('w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-200', animate && 'animate-check')}
      style={style}
    >
      {status === 'completed'
        ? <Check className="h-3 w-3" strokeWidth={3} />
        : status === 'in_progress'
          ? <Clock className="h-3 w-3" />
          : <Circle className="h-3 w-3" />
      }
    </span>
  )
})

/* ── TaskItem ── */
function TaskItem({ task, onUpdate, onDelete }: {
  task: Task
  onUpdate: (id: string, s: TaskStatus) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const cycle: Record<TaskStatus, TaskStatus> = {
    pending: 'in_progress', in_progress: 'completed', completed: 'pending'
  }

  // Single tap = next in cycle. Long press (500ms) = mark complete directly.
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const didLongPress = useRef(false)

  const handlePressStart = () => {
    didLongPress.current = false
    pressTimer.current = setTimeout(async () => {
      didLongPress.current = true
      if (task.status !== 'completed') {
        if ('vibrate' in navigator) navigator.vibrate([30, 20, 30])
        await onUpdate(task.id, 'completed')
      }
    }, 500)
  }

  const handlePressEnd = async () => {
    if (pressTimer.current) clearTimeout(pressTimer.current)
    if (!didLongPress.current) {
      const next = cycle[task.status]
      if (next === 'completed' && 'vibrate' in navigator) navigator.vibrate(8)
      await onUpdate(task.id, next)
    }
  }

  const handlePressCancel = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current)
    didLongPress.current = false
  }

  return (
    <div data-task-item="" role="listitem" tabIndex={-1} className="flex items-start gap-2 px-3 py-3 rounded-xl hover:bg-[var(--bg-hover)] transition-colors group focus-within:bg-[var(--bg-hover)]">
      <button
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressCancel}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onTouchCancel={handlePressCancel}
        onKeyDown={async (e) => {
          if (e.key === 'Enter' && e.shiftKey) {
            e.preventDefault()
            if (task.status !== 'completed') await onUpdate(task.id, 'completed')
          } else if (e.key === 'Enter') {
            e.preventDefault()
            const next = cycle[task.status]
            await onUpdate(task.id, next)
          } else if (e.key === ' ') {
            e.preventDefault()
            const next = cycle[task.status]
            await onUpdate(task.id, next)
          }
        }}
        className="flex-shrink-0 flex items-center justify-center rounded-full -ml-2 -mt-1.5"
        style={{ minWidth: 44, minHeight: 44 }}
        aria-label={task.status === 'completed' ? 'Mark as pending' : 'Press Enter to cycle · Shift+Enter to complete'}
        title="Enter to cycle · Shift+Enter to complete directly"
      >
        <TaskCheckCircle status={task.status} />
      </button>

      <div className="flex-1 min-w-0 pt-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%', width: '100%' }}>
            <span className={cn('text-sm leading-snug transition-all')}
              style={{
                color: 'var(--text-primary)',
                opacity: task.status === 'completed' ? 0.45 : 1,
                transition: 'opacity 200ms ease',
              }}>
              {task.title}
            </span>
            {task.status === 'completed' && (
              <svg
                key={`strike-${task.id}`}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: 0,
                  width: '100%',
                  height: 3,
                  overflow: 'visible',
                  pointerEvents: 'none',
                  transform: 'translateY(-50%)',
                }}
              >
                <line
                  x1="0" y1="1.5"
                  x2="100%" y2="1.5"
                  stroke="var(--text-muted)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="200"
                  strokeDashoffset="200"
                  style={{ animation: 'strikethrough 300ms 80ms ease-out forwards' }}
                />
              </svg>
            )}
          </div>
          {task.priority && task.priority !== 'medium' && task.status !== 'completed' && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold"
              style={{
                background: task.priority === 'high'
                  ? 'rgba(192,57,43,0.12)'
                  : 'rgba(180,83,9,0.10)',
                color: task.priority === 'high' ? 'var(--danger)' : 'var(--warning)',
                fontFamily: 'var(--font-sans)',
              }}
              aria-label={`${task.priority} priority`}
            >
              {task.priority}
            </span>
          )}
          {task.assignedTo && (
            <span
              className="flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium ml-auto"
              style={{
                background: task.assignedTo === 'me'      ? 'rgba(200,88,26,0.10)'
                          : task.assignedTo === 'partner'  ? 'rgba(29,111,164,0.10)'
                          : 'rgba(45,122,79,0.10)',
                color: task.assignedTo === 'me'      ? 'var(--accent-primary)'
                     : task.assignedTo === 'partner'  ? 'var(--info)'
                     : 'var(--success)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {task.assignedTo === 'me' ? 'Mine' : task.assignedTo === 'partner' ? "Partner's" : 'Together'}
            </span>
          )}
        </div>
        {task.dueDate && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Due {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </p>
        )}
      </div>

      <button
        onClick={() => onDelete(task.id)}
        className={cn(
          'flex-shrink-0 flex items-center justify-center rounded-xl transition-all',
          'transition-colors',
          'text-[var(--text-muted)] opacity-30 sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
        )}
        style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
        onMouseEnter={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)' }}
        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}
        aria-label="Delete task"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

/* ── Quick-add bar ── */
function QuickAddBar({ onAdd }: { onAdd: (title: string) => Promise<void> }) {
  const [val, setVal] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = async () => {
    const t = val.trim()
    if (!t) return
    setLoading(true)
    try {
      await (onAdd as (t: string) => Promise<void>)(t)
      setVal('')
      inputRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border px-3"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', height: 44 }}>
      <input
        ref={inputRef}
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') submit() }}
        placeholder="Add a task quickly..."
        className="flex-1 bg-transparent outline-none text-sm"
        style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
        aria-label="Quick add task"
      />
      <button
        onClick={submit}
        disabled={loading || !val.trim()}
        className="flex items-center justify-center rounded-lg transition-colors"
        style={{ minWidth: 44, minHeight: 44, color: val.trim() ? 'var(--accent-primary)' : 'var(--text-muted)' }}
        aria-label="Add task"
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  )
}

/* ── Animated progress bar ── */
function ProgressBar({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    const t = requestAnimationFrame(() => setDisplay(value))
    return () => cancelAnimationFrame(t)
  }, [value])
  return (
    <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
      <div
        className="h-full rounded-full flex items-center justify-end pr-2"
        style={{
          width: `${display}%`,
          background: 'var(--accent-primary)',
          transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
          minWidth: display > 0 ? 28 : 0,
        }}
      >
        {display > 18 && (
          <span style={{
            color: '#ffffff',
            fontSize: '9px',
            fontWeight: 700,
            fontFamily: 'var(--font-sans)',
            lineHeight: 1,
            letterSpacing: '0.03em',
          }}>
            {Math.round(display)}%
          </span>
        )}
      </div>
    </div>
  )
}

/* ── Main Page ── */
export default function TasksPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { tasks, isLoading, completedCount, pendingCount, updateTask, removeTask, addTask } = useTasks(weddingId)
  const addModal = useDisclosure()
  const { register } = useModalContext()
  useEffect(() => register('task', addModal.open), [register, addModal.open])
  const [filter, setFilter] = useState<TaskStatus | 'all' | 'mine' | 'partner'>('all')
  const { wedding } = useWeddingContext()
  const [activePhase, setActivePhase] = useState<string>('all')

  const daysLeft = wedding ? Math.ceil(
    (new Date(wedding.date).getTime() - Date.now()) / 86400000
  ) : null

  const currentPhaseId = useMemo(() => {
    if (daysLeft === null) return 'all'
    const match = PHASES.slice(1).find(p => daysLeft >= p.min && daysLeft <= p.max)
    return match?.id ?? 'sprint'
  }, [daysLeft])
  const [activeTabIdx, setActiveTabIdx] = useState(0)

  const filtered =
    filter === 'all'     ? tasks
    : filter === 'mine'    ? tasks.filter(t => t.assignedTo === 'me')
    : filter === 'partner' ? tasks.filter(t => t.assignedTo === 'partner')
    : tasks.filter(t => t.status === (filter as TaskStatus))

  const phaseFiltered = useMemo(() => {
    if (activePhase === 'all') return filtered
    const phase = PHASES.find(p => p.id === activePhase)
    if (!phase) return filtered
    return filtered.filter(t => {
      if (!t.dueDate) return true
      const taskDays = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / 86400000)
      return taskDays >= phase.min && taskDays <= phase.max
    })
  }, [filtered, activePhase])
  const total = tasks.length
  const progress = total > 0 ? Math.round((completedCount / total) * 100) : 0

  const handleUpdate = async (id: string, status: TaskStatus) => {
    const label = status === 'completed' ? 'Task completed'
      : status === 'in_progress' ? 'In progress'
      : 'Task reset'
    await toast.promise(updateTask(id, { status }), {
      loading: 'Updating…', success: label, error: 'Could not update task',
    })

  }

  const handleDelete = async (id: string) => {
    const title = tasks.find(t => t.id === id)?.title ?? 'Task'
    await toast.promise(removeTask(id), {
      loading: 'Removing…', success: `"${title}" removed`, error: 'Could not remove',
    })
  }

  const handleQuickAdd = async (title: string) => {
    if (!addTask) throw new Error('addTask not available')
    await toast.promise(addTask({ title, dueDate: '', priority: 'medium' as TaskPriority }), {
      loading: 'Adding…', success: 'Task added', error: 'Could not add',
    })
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto animate-slide-up">
      <PageHeader
        title="Tasks"
        subtitle={total > 0 ? `${completedCount} of ${total} completed` : 'Your wedding checklist'}
        action={<ShimmerButton onClick={addModal.open} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" /> Add Task</ShimmerButton>}
        decoration={
          <svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--success)', marginTop: 4 }}>
            <rect x="8" y="8" width="32" height="32" rx="8" strokeWidth="2" />
            <path d="M16 24 L22 30 L32 18" strokeWidth="3" />
          </svg>
        }
      />

      {total > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 mb-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="flex items-center justify-between text-sm mb-2">
            <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}>Overall progress</span>
          </div>
          <ProgressBar value={progress} />
        </div>
      )}

      {/* Phase filter */}
      {daysLeft !== null && daysLeft > 0 && (
        <div style={{ marginBottom: 12 }}>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)',
            marginBottom: 8,
          }}>
            Planning phase
          </p>
          <div className="flex flex-wrap gap-2">
            {PHASES.map(phase => {
              const isCurrent = phase.id === currentPhaseId
              const isActive  = phase.id === activePhase
              return (
                <button
                  key={phase.id}
                  onClick={() => setActivePhase(phase.id)}
                  style={{
                    fontSize: 12, fontWeight: 500, fontFamily: 'var(--font-sans)',
                    padding: '4px 12px', borderRadius: 20, cursor: 'pointer',
                    border: isActive ? '1px solid var(--accent-primary)' : isCurrent ? '1px dashed var(--accent-primary)' : '1px solid var(--border)',
                    background: isActive ? 'var(--accent-primary)' : 'transparent',
                    color: isActive ? '#fff' : isCurrent ? 'var(--accent-primary)' : 'var(--text-muted)',
                    transition: 'all 150ms ease',
                  }}
                >
                  {phase.label}{isCurrent && phase.id !== 'all' ? ' ·' : ''}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Tab strip */}
      <div className="relative flex gap-1 p-1 rounded-xl mb-4 overflow-x-auto" style={{ background: 'var(--bg-muted)' }}>
        {STATUS_TABS.map((tab, i) => (
          <button key={tab.value}
            onClick={() => { setFilter(tab.value); setActiveTabIdx(i) }}
            className={cn(
              'flex-1 min-w-fit px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
              filter === tab.value
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
            style={{ fontFamily: 'var(--font-sans)' }}
          >{tab.label}</button>
        ))}
      </div>

      <QuickAddBar onAdd={handleQuickAdd} />

      {isLoading ? (
        <div className="space-y-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <div className="skeleton h-5 w-5 rounded-full flex-shrink-0" />
              <div className="skeleton h-3.5 rounded flex-1" style={{ width: `${60 + i * 8}%` }} />
            </div>
          ))}
        </div>
      ) : phaseFiltered.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-10 w-10" />}
          title={filter === 'all' ? 'No tasks yet' : `No ${filter.replace('_', ' ')} tasks`}
          description="Add tasks, assign them to people, and track what's done."
          action={filter === 'all' ? { label: 'Add first task', onClick: addModal.open } : undefined}
        />
      ) : (
        <div style={{ position: 'relative' }}>
          <div
            className="hide-scrollbar"
            style={{
              maxHeight: '65vh',
              overflowY: 'auto',
              scrollbarWidth: 'none',
            }}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
              const items = Array.from(
                e.currentTarget.querySelectorAll<HTMLElement>('[data-task-item]')
              )
              // activeElement may be a button/input inside the task row — walk up to find the row
              let active = document.activeElement as HTMLElement | null
              while (active && !active.hasAttribute('data-task-item')) {
                if (active === e.currentTarget || !active.parentElement) { active = null; break }
                active = active.parentElement
              }
              const idx = active ? items.indexOf(active) : -1
              if (e.key === 'ArrowDown' && idx < items.length - 1) {
                e.preventDefault()
                items[idx + 1].focus()
              }
              if (e.key === 'ArrowUp' && idx > 0) {
                e.preventDefault()
                items[idx - 1].focus()
              }
            }}
          >
            <div role="list" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] divide-y divide-[var(--border)] overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
              {phaseFiltered.map((task, i) => (
                <div key={task.id} className="animate-slide-up" style={{ animationDelay: `${i * 30}ms` }}>
                  <TaskItem task={task} onUpdate={handleUpdate} onDelete={handleDelete} />
                </div>
              ))}
            </div>
          </div>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: 0, left: 0, right: 0,
              height: 64,
              background: 'linear-gradient(to bottom, transparent 0%, var(--bg-card) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>
      )}

      {/* Mobile FAB */}
      <button
        className="fab md:hidden"
        onClick={addModal.open}
        aria-label="Add task"
      >
        <Plus className="h-6 w-6" />
      </button>

      <TaskFormModal
        isOpen={addModal.isOpen}
        onClose={addModal.close}
        onSubmit={async (data) => {
          if (!addTask) throw new Error('addTask not available')
          await toast.promise(addTask({ ...data }), {
            loading: 'Adding…', success: 'Task added', error: 'Could not add task',
          })
          addModal.close()
        }}
      />
    </div>
  )
}
