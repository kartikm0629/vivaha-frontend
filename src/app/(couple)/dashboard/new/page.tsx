'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, MapPin, User, Users } from 'lucide-react'
import { DiyaIcon } from '@/components/ui/diya-icon'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { weddingService } from '@/services/wedding.service'

const ROLES = [
  { value: 'couple', label: 'We are the couple', desc: 'Planning our own wedding' },
  { value: 'planner', label: 'I am a planner', desc: 'Managing weddings professionally' },
]

export default function NewWeddingPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', date: '', city: '', coupleNames: '', role: 'couple' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.date) { setError('Wedding name and date are required'); return }
    setIsLoading(true)
    setError('')
    try {
      const wedding = await weddingService.create(form)
      router.push(`/dashboard/${wedding.id}`)
    } catch {
      setError('Could not create wedding. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
      {/* Jali background */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'var(--jali-pattern)', backgroundSize: '60px 60px' }} />

      <div className="w-full max-w-md animate-slide-up relative z-10">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:text-[var(--accent-primary)]"
          style={{ color: 'var(--text-muted)' }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>

        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-8">
          <DiyaIcon size={20} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)' }}>Vivaha</span>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-7 shadow-md">
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Create your wedding
          </h1>
          <p className="text-sm mb-7" style={{ color: 'var(--text-muted)' }}>
            Name your wedding and set the date
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selector */}
            <div>
              <p className="text-xs font-medium mb-2.5" style={{ color: 'var(--text-secondary)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>I am</p>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, role: r.value }))}
                    className="text-left p-3.5 rounded-xl border transition-all text-sm"
                    style={{
                      background: form.role === r.value ? 'var(--accent-muted)' : 'var(--bg-muted)',
                      borderColor: form.role === r.value ? 'var(--accent-primary)' : 'var(--border)',
                      color: form.role === r.value ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <div className="font-medium mb-0.5">{r.label}</div>
                    <div className="text-xs opacity-70">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Wedding name"
              required
              aria-required="true"
              value={form.name}
              onChange={set('name')}
              placeholder="Priya & Arjun's Wedding"
              leftAddon={<DiyaIcon size={16} />}
              autoFocus
            />
            <Input
              label="Wedding date"
              type="date"
              required
              aria-required="true"
              value={form.date}
              onChange={set('date')}
              leftAddon={<CalendarDays className="h-4 w-4" />}
            />
            <Input
              label="City (optional)"
              value={form.city}
              onChange={set('city')}
              placeholder="Jaipur, Udaipur, Mumbai…"
              leftAddon={<MapPin className="h-4 w-4" />}
            />

            {error && (
<div className="rounded-xl px-3 py-2.5 text-sm" style={{ background: 'color-mix(in srgb, var(--danger) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--danger) 20%, transparent)', color: 'var(--danger)', fontFamily: 'var(--font-sans)' }} role="alert">
                {error}
              </div>
            )}

            <Button className="w-full" type="submit" isLoading={isLoading} size="lg">
              Create wedding workspace
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
