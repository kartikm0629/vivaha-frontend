'use client'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { WeddingEvent, CreateEventPayload, EventType } from '@/types/event.types'

const TYPE_OPTIONS = [
  { value: 'mehendi',   label: 'Mehendi'   },
  { value: 'haldi',     label: 'Haldi'     },
  { value: 'sangeet',   label: 'Sangeet'   },
  { value: 'ceremony',  label: 'Ceremony'  },
  { value: 'reception', label: 'Reception' },
  { value: 'custom',    label: 'Custom'    },
]

const empty: CreateEventPayload = {
  name: '', type: 'ceremony', date: '', time: '', venue: '', description: '',
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateEventPayload) => Promise<void>
  initialData?: WeddingEvent
}

export function EventFormModal({ isOpen, onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState<CreateEventPayload>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateEventPayload, string>>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm(initialData
        ? { name: initialData.name, type: initialData.type, date: initialData.date,
            time: initialData.time ?? '', venue: initialData.venue ?? '', description: initialData.description ?? '' }
        : empty)
      setErrors({})
    }
  }, [isOpen, initialData])

  const set = (key: keyof CreateEventPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm(p => ({ ...p, [key]: e.target.value }))
      setErrors(p => ({ ...p, [key]: undefined }))
    }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.name.trim()) e.name = 'Event name is required'
    if (!form.date) e.date = 'Date is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try { await onSubmit(form) } finally { setIsLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Event' : 'Add Event'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Event name" required value={form.name} onChange={set('name')}
          error={errors.name} placeholder="e.g. Sangeet Night" autoFocus />
        <Select label="Type" value={form.type} onChange={set('type')} options={TYPE_OPTIONS} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Date" type="date" required value={form.date} onChange={set('date')} error={errors.date} />
          <Input label="Time" type="time" value={form.time} onChange={set('time')} placeholder="Optional" />
        </div>
        <Input label="Venue" value={form.venue} onChange={set('venue')} placeholder="Hotel, banquet hall, garden…" />
        <Textarea label="Notes" value={form.description} onChange={set('description')}
          placeholder="Dress code, parking, special arrangements…" />
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save Changes' : 'Add Event'}</Button>
        </div>
      </form>
    </Modal>
  )
}
