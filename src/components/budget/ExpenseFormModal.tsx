'use client'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Expense, CreateExpensePayload, BudgetCategory } from '@/types/budget.types'

const STATUS_OPTIONS = [
  { value: 'pending',      label: 'Pending'      },
  { value: 'advance_paid', label: 'Advance Paid' },
  { value: 'paid',         label: 'Paid in Full' },
  { value: 'overdue',      label: 'Overdue'      },
]

const empty: CreateExpensePayload = {
  categoryId: '', vendorName: '', amount: 0, amountPaid: 0, dueDate: '', status: 'pending', notes: '',
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateExpensePayload) => Promise<void>
  categories: BudgetCategory[]
  initialData?: Expense
}

export function ExpenseFormModal({ isOpen, onClose, onSubmit, categories, initialData }: Props) {
  const [form, setForm] = useState<CreateExpensePayload>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateExpensePayload, string>>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm(initialData
        ? { categoryId: initialData.categoryId, vendorName: initialData.vendorName,
            amount: initialData.amount, amountPaid: initialData.amountPaid ?? 0,
            dueDate: initialData.dueDate ?? '', status: initialData.status, notes: initialData.notes ?? '' }
        : { ...empty, categoryId: categories[0]?.id ?? '' })
      setErrors({})
    }
  }, [isOpen, initialData, categories])

  const set = (key: keyof CreateExpensePayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const val = ['amount', 'amountPaid'].includes(key) ? Number(e.target.value) : e.target.value
      setForm(p => ({ ...p, [key]: val }))
      setErrors(p => ({ ...p, [key]: undefined }))
    }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.vendorName.trim()) e.vendorName = 'Vendor name is required'
    if (!form.amount || form.amount <= 0) e.amount = 'Enter a valid amount'
    if (!form.categoryId) e.categoryId = 'Select a category'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try { await onSubmit(form) } finally { setIsLoading(false) }
  }

  const catOptions = categories.map(c => ({ value: c.id, label: c.name }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Expense' : 'Add Expense'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Vendor / item" required value={form.vendorName} onChange={set('vendorName')}
          error={errors.vendorName} placeholder="e.g. Royal Caterers, Photographer…" autoFocus />
        {catOptions.length > 0 && (
          <Select label="Category" value={form.categoryId} onChange={set('categoryId')}
            options={catOptions} error={errors.categoryId} />
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Total amount (₹)" type="number" min="0" required
            value={form.amount || ''} onChange={set('amount')} error={errors.amount} placeholder="0" />
          <Input label="Amount paid (₹)" type="number" min="0"
            value={form.amountPaid || ''} onChange={set('amountPaid')} placeholder="0" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Due date" type="date" value={form.dueDate ?? ''} onChange={set('dueDate')} />
          <Select label="Status" value={form.status ?? 'pending'} onChange={set('status')} options={STATUS_OPTIONS} />
        </div>
        <Textarea label="Notes" value={form.notes ?? ''} onChange={set('notes')}
          placeholder="Contract details, contact person, payment method…" />
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{initialData ? 'Save Changes' : 'Add Expense'}</Button>
        </div>
      </form>
    </Modal>
  )
}
