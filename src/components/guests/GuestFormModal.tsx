'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Guest, GuestFormData } from '@/types/index'

const GROUP_OPTIONS = [
  { label: 'Bride Family',  value: 'bride_family'  },
  { label: 'Groom Family',  value: 'groom_family'  },
  { label: 'Friends',       value: 'friends'       },
  { label: 'General',       value: 'general'       },
]

const RSVP_OPTIONS = [
  { label: 'Pending',   value: 'pending'   },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Declined',  value: 'declined'  },
  { label: 'Maybe',     value: 'maybe'     },
]

interface GuestFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: GuestFormData) => Promise<void>
  initialData?: Guest
}

const defaultForm: GuestFormData = {
  name: '', group: 'general', phone: '', email: '', rsvpStatus: 'pending', notes: '',
}

export function GuestFormModal({ isOpen, onClose, onSubmit, initialData }: GuestFormModalProps) {
  const [form, setForm] = useState<GuestFormData>(
    initialData
      ? { name: initialData.name, group: initialData.group, phone: initialData.phone ?? '',
          email: initialData.email ?? '', rsvpStatus: initialData.rsvpStatus, notes: initialData.notes ?? '' }
      : defaultForm
  )
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<GuestFormData>>({})

  const validate = (): boolean => {
    const e: Partial<GuestFormData> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try {
      await onSubmit(form)
      setForm(defaultForm)
    } finally {
      setIsLoading(false)
    }
  }

  const set = (key: keyof GuestFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }))
    setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Guest' : 'Add Guest'}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Name"
          required
          aria-required="true"
          value={form.name}
          onChange={set('name')}
          error={errors.name}
          placeholder="Full name"
        />
        <Select
          label="Group"
          value={form.group}
          onChange={set('group')}
          options={GROUP_OPTIONS}
        />
        {/* Mobile: stacked, sm+: side by side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Phone"
            value={form.phone}
            onChange={set('phone')}
            placeholder="Optional"
            type="tel"
          />
          <Input
            label="Email"
            value={form.email}
            onChange={set('email')}
            placeholder="Optional"
            type="email"
          />
        </div>
        <Select
          label="RSVP Status"
          value={form.rsvpStatus}
          onChange={set('rsvpStatus')}
          options={RSVP_OPTIONS}
        />
        <Textarea
          label="Notes"
          value={form.notes}
          onChange={set('notes')}
          placeholder="Dietary needs, accessibility, travel details…"
        />
        {/* Sticky footer so buttons are always visible on landscape mobile */}
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 bg-[var(--bg-card)] border-t border-[var(--border)] rounded-b-2xl">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>
            {initialData ? 'Save Changes' : 'Add Guest'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/* ─── GuestStatsBar ─── */
import type { GuestStats } from '@/types/index'

export function GuestStatsBar({ stats }: { stats: GuestStats }) {
  const items = [
    { label: 'Total',     value: stats.total,     color: 'text-[var(--text-primary)]' },
    { label: 'Confirmed', value: stats.confirmed,  color: '', style: { color: 'var(--success)' } },
    { label: 'Pending',   value: stats.pending,    color: '', style: { color: 'var(--warning)' } },
    { label: 'Declined',  value: stats.declined,   color: '', style: { color: 'var(--danger)' }  },
    { label: 'Maybe',     value: stats.maybe,      color: '', style: { color: 'var(--info)' }   },
  ]
  return (
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
      {items.map(item => (
        <div key={item.label} className="surface p-4 shadow-card text-center">
          <p className={`text-2xl font-bold font-display ${item.color}`}>{item.value}</p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.label}</p>
        </div>
      ))}
    </div>
  )
}
