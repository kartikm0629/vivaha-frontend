'use client'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Accommodation, CreateAccommodationPayload } from '@/types/accommodation.types'

const empty: CreateAccommodationPayload = {
  guestName: '', hotelName: '', roomNumber: '', checkIn: '', checkOut: '',
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateAccommodationPayload) => Promise<void>
  initialData?: Accommodation
}

export function AccommodationFormModal({ isOpen, onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState<CreateAccommodationPayload>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateAccommodationPayload, string>>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm(initialData
        ? { guestName: initialData.guestName ?? '', hotelName: initialData.hotelName,
            roomNumber: initialData.roomNumber ?? '', checkIn: initialData.checkIn, checkOut: initialData.checkOut }
        : empty)
      setErrors({})
    }
  }, [isOpen, initialData])

  const set = (key: keyof CreateAccommodationPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(p => ({ ...p, [key]: e.target.value }))
      setErrors(p => ({ ...p, [key]: undefined }))
    }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.guestName?.trim()) e.guestName = 'Guest name is required'
    if (!form.hotelName.trim()) e.hotelName = 'Hotel name is required'
    if (!form.checkIn) e.checkIn = 'Check-in date required'
    if (!form.checkOut) e.checkOut = 'Check-out date required'
    if (form.checkIn && form.checkOut && form.checkIn >= form.checkOut)
      e.checkOut = 'Check-out must be after check-in'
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
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Room Assignment' : 'Assign Room'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Guest name" required value={form.guestName ?? ''} onChange={set('guestName')}
          error={errors.guestName} placeholder="Who is staying?" autoFocus />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Hotel / property" required value={form.hotelName} onChange={set('hotelName')}
            error={errors.hotelName} placeholder="Hotel name" />
          <Input label="Room number" value={form.roomNumber ?? ''} onChange={set('roomNumber')}
            placeholder="101, Suite A… (optional)" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Check-in" type="date" required value={form.checkIn} onChange={set('checkIn')} error={errors.checkIn} />
          <Input label="Check-out" type="date" required value={form.checkOut} onChange={set('checkOut')} error={errors.checkOut} />
        </div>
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save Changes' : 'Assign Room'}</Button>
        </div>
      </form>
    </Modal>
  )
}
