'use client'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Shagun, CreateShagunPayload } from '@/types/shagun.types'

const GIFT_TYPE_OPTIONS = [
  { value: 'cash',     label: 'Cash'     },
  { value: 'envelope', label: 'Envelope' },
  { value: 'gift',     label: 'Gift'     },
  { value: 'other',    label: 'Other'    },
]

const empty: CreateShagunPayload = {
  giverName: '', amount: 0, giftType: 'cash', eventId: '', returnGift: '', notes: '',
}

interface EventOption { id: string; name: string }

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateShagunPayload) => Promise<void>
  events?: EventOption[]
  initialData?: Shagun
}

export function ShagunFormModal({ isOpen, onClose, onSubmit, events = [], initialData }: Props) {
  const [form, setForm] = useState<CreateShagunPayload>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateShagunPayload, string>>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm(initialData
        ? { giverName: initialData.giverName, amount: initialData.amount ?? 0,
            giftType: initialData.giftType, eventId: initialData.eventId ?? '',
            returnGift: initialData.returnGift ?? '', notes: initialData.notes ?? '' }
        : empty)
      setErrors({})
    }
  }, [isOpen, initialData])

  const set = (key: keyof CreateShagunPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const val = key === 'amount' ? Number(e.target.value) : e.target.value
      setForm(p => ({ ...p, [key]: val }))
      setErrors(p => ({ ...p, [key]: undefined }))
    }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.giverName.trim()) e.giverName = 'Giver name is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try { await onSubmit(form) } finally { setIsLoading(false) }
  }

  const eventOptions = [
    { value: '', label: 'General / No ceremony' },
    ...events.map(e => ({ value: e.id, label: e.name })),
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Shagun Entry' : 'Record Shagun'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Given by" required value={form.giverName} onChange={set('giverName')}
          error={errors.giverName} placeholder="Guest name or family…" autoFocus />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Amount (₹)" type="number" min="0"
            value={form.amount || ''} onChange={set('amount')} placeholder="0" />
          <Select label="Gift type" value={form.giftType} onChange={set('giftType')} options={GIFT_TYPE_OPTIONS} />
        </div>
        {eventOptions.length > 1 && (
          <Select label="Ceremony" value={form.eventId ?? ''} onChange={set('eventId')} options={eventOptions} />
        )}
        <Input label="Return gift given" value={form.returnGift ?? ''} onChange={set('returnGift')}
          placeholder="Saree, dry fruits, box of sweets… (optional)" />
        <Textarea label="Notes" value={form.notes ?? ''} onChange={set('notes')}
          placeholder="Any additional details…" />
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save Changes' : 'Record Gift'}</Button>
        </div>
      </form>
    </Modal>
  )
}
