'use client'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Task, CreateTaskPayload } from '@/types/task.types'

const PRIORITY_OPTIONS = [
  { value: 'high',   label: 'High'   },
  { value: 'medium', label: 'Medium' },
  { value: 'low',    label: 'Low'    },
]

const empty: CreateTaskPayload = { title: '', dueDate: '', priority: 'medium', notes: '' }

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateTaskPayload) => Promise<void>
  initialData?: Task
}

export function TaskFormModal({ isOpen, onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState<CreateTaskPayload>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateTaskPayload, string>>>({})
  const [isLoading, setIsLoading] = useState(false)

  // TODO: add assignedMemberId dropdown populated from usePlannerTeam() when in planner context

  useEffect(() => {
    if (isOpen) {
      setForm(initialData
        ? { title: initialData.title, dueDate: initialData.dueDate ?? '',
            priority: (initialData).priority ?? 'medium', notes: (initialData).notes ?? '' }
        : empty)
      setErrors({})
    }
  }, [isOpen, initialData])

  const set = (key: keyof CreateTaskPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm(p => ({ ...p, [key]: e.target.value }))
      setErrors(p => ({ ...p, [key]: undefined }))
    }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.title.trim()) e.title = 'Task name is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try {
      await onSubmit(form)
      if ('vibrate' in navigator) navigator.vibrate(8)
    } finally { setIsLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Task' : 'Add Task'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Task" required value={form.title} onChange={set('title')}
          error={errors.title} placeholder="e.g. Confirm caterer final menu" autoFocus />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Due date" type="date" value={form.dueDate ?? ''} onChange={set('dueDate')} />
          <Select label="Priority" value={(form).priority ?? 'medium'} onChange={set('priority')} options={PRIORITY_OPTIONS} />
        </div>
        <Textarea label="Notes" value={(form).notes ?? ''} onChange={set('notes')}
          placeholder="Any additional context…" />
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save Changes' : 'Add Task'}</Button>
        </div>
      </form>
    </Modal>
  )
}
