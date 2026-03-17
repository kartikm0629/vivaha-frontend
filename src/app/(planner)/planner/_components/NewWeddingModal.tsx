'use client'
import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { weddingService } from '@/services/wedding.service'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function NewWeddingModal({ isOpen, onClose, onSuccess }: Props) {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', coupleNames: '', date: '', city: '' })
  const [isLoading, setIsLoading] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.date) { toast.error('Wedding name and date are required'); return }
    setIsLoading(true)
    try {
      const w = await weddingService.create({ name: form.name, date: form.date, city: form.city, coupleNames: form.coupleNames })
      toast.success(`${w.name} created`)
      onClose()
      onSuccess()
      router.push(`/planner/${w.id}`)
    } catch {
      toast.error('Could not create wedding')
    } finally {
      setIsLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New wedding" description="Add a new client wedding to your workspace">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Wedding name" value={form.name} onChange={set('name')} placeholder="e.g. Sharma Wedding 2025" required />
        <Input label="Client couple's names" value={form.coupleNames} onChange={set('coupleNames')} placeholder="e.g. Priya & Arjun Sharma" />
        <Input label="Wedding date" type="date" value={form.date} onChange={set('date')} required />
        <Input label="City" value={form.city} onChange={set('city')} placeholder="Mumbai" />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Create wedding</Button>
        </div>
      </form>
    </Modal>
  )
}
