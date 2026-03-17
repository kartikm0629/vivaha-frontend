'use client'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Vendor, CreateVendorPayload, VendorCategory } from '../types/vendor.types'
import { VENDOR_CATEGORY_LABELS } from '../types/vendor.types'

const CATEGORY_OPTIONS = (Object.keys(VENDOR_CATEGORY_LABELS) as VendorCategory[]).map(v => ({
  value: v, label: VENDOR_CATEGORY_LABELS[v],
}))

const empty: CreateVendorPayload = { name: '', category: 'other', contactName: '', phone: '', email: '', website: '', address: '', notes: '' }

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateVendorPayload) => Promise<void>
  initialData?: Vendor
  initialName?: string
}

export function VendorFormModal({ isOpen, onClose, onSubmit, initialData, initialName }: Props) {
  const [form, setForm] = useState<CreateVendorPayload>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateVendorPayload, string>>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (initialName && !initialData) {
        setForm({ ...empty, name: initialName })
        return
      }
      setForm(initialData ? {
        name: initialData.name, category: initialData.category,
        contactName: initialData.contactName ?? '', phone: initialData.phone ?? '',
        email: initialData.email ?? '', website: initialData.website ?? '',
        address: initialData.address ?? '', notes: initialData.notes ?? '',
      } : empty)
      setErrors({})
    }
  }, [isOpen, initialData, initialName])

  const set = (key: keyof CreateVendorPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(p => ({ ...p, [key]: e.target.value }))
    setErrors(p => ({ ...p, [key]: undefined }))
  }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.name.trim()) e.name = 'Vendor name is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try { await onSubmit(form); onClose() }
    catch (err) { /* parent handles toast */ }
    finally { setIsLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit vendor' : 'Add vendor'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Vendor name" value={form.name} onChange={set('name')} error={errors.name} required autoFocus placeholder="e.g. Royal Caterers" />
        <Select label="Category" value={form.category} onChange={set('category')} options={CATEGORY_OPTIONS} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Contact person" value={form.contactName ?? ''} onChange={set('contactName')} placeholder="Name" />
          <Input label="Phone" type="tel" value={form.phone ?? ''} onChange={set('phone')} placeholder="+91 98765 43210" />
        </div>
        <Input label="Email" type="email" value={form.email ?? ''} onChange={set('email')} placeholder="vendor@example.com" />
        <Input label="Website" value={form.website ?? ''} onChange={set('website')} placeholder="https://" />
        <Input label="Address" value={form.address ?? ''} onChange={set('address')} placeholder="City, State" />
        <Textarea label="Notes" value={form.notes ?? ''} onChange={set('notes')} placeholder="Contract details, payment terms, anything else…" />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save changes' : 'Add vendor'}</Button>
        </div>
      </form>
    </Modal>
  )
}
