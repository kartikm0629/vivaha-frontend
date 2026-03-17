'use client'
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { useWeddingContext } from '@/context/WeddingContext'

const TEMPLATES = [
  {
    id: 'vendor_payment',
    label: 'Vendor payment reminder',
    category: 'vendor',
    template: (coupleNames: string) =>
      `Hi, this is a reminder that the next payment instalment for the ${coupleNames} wedding is due. Please confirm receipt and share the updated invoice. Thank you.`,
  },
  {
    id: 'rsvp_followup',
    label: 'RSVP follow-up',
    category: 'guest',
    template: (coupleNames: string) =>
      `Hi! We're finalising the guest list for ${coupleNames}'s wedding and would love to confirm your attendance. Could you please let us know if you'll be joining us? Looking forward to celebrating with you.`,
  },
  {
    id: 'outstation_welcome',
    label: 'Outstation guest welcome',
    category: 'guest',
    template: (coupleNames: string) =>
      `Welcome to the city for ${coupleNames}'s wedding! We have arranged accommodation for you — please find the hotel details and check-in instructions attached. For any questions, feel free to reach out directly.`,
  },
  {
    id: 'team_briefing',
    label: 'Day-of team briefing',
    category: 'team',
    template: (coupleNames: string) =>
      `Good morning team. Today is the ${coupleNames} wedding. Please ensure you are at the venue 30 minutes before start time. The run sheet has been shared above. Key contacts: [add here]. Let's make it a great day.`,
  },
  {
    id: 'venue_confirmation',
    label: 'Venue confirmation',
    category: 'vendor',
    template: (coupleNames: string) =>
      `Hi, this is to confirm the booking for ${coupleNames}'s wedding. Please share the final checklist of what is included, setup time, and the name of the on-site coordinator who will be our point of contact on the day.`,
  },
]

const CATEGORIES = ['all', 'vendor', 'guest', 'team'] as const

export default function TemplatesPage() {
  const { wedding } = useWeddingContext()
  const coupleNames = wedding?.coupleNames ?? wedding?.name ?? 'the couple'
  const [filter, setFilter] = useState<typeof CATEGORIES[number]>('all')
  const [copied, setCopied] = useState<string | null>(null)

  const filtered = TEMPLATES.filter(t => filter === 'all' || t.category === filter)

  const copyTemplate = (t: typeof TEMPLATES[number]) => {
    navigator.clipboard.writeText(t.template(coupleNames))
    if ('vibrate' in navigator) navigator.vibrate(8)
    setCopied(t.id)
    setTimeout(() => setCopied(null), 2000)
    toast('Copied — paste into WhatsApp')
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto animate-slide-up">
      <PageHeader
        title="WhatsApp templates"
        subtitle="Pre-written messages — tap to copy, paste into WhatsApp"
      />

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={{
            fontSize: 12, fontWeight: 500, padding: '4px 12px', borderRadius: 20,
            cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 150ms ease',
            border: filter === cat ? '1px solid var(--info)' : '1px solid var(--border)',
            background: filter === cat ? 'var(--info)' : 'transparent',
            color: filter === cat ? '#fff' : 'var(--text-muted)',
          }}>
            {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(t => (
          <div key={t.id} style={{
            padding: '14px 16px', borderRadius: 14,
            border: '1px solid var(--border)', background: 'var(--bg-card)',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                  {t.label}
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                  {t.template(coupleNames)}
                </p>
              </div>
              <button
                onClick={() => copyTemplate(t)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  border: '1px solid var(--border)', background: copied === t.id ? 'var(--success)' : 'var(--bg-muted)',
                  color: copied === t.id ? '#fff' : 'var(--text-muted)',
                  cursor: 'pointer', transition: 'all 150ms ease',
                }}
                aria-label={`Copy ${t.label}`}
              >
                {copied === t.id ? <Check style={{ width: 15, height: 15 }} /> : <Copy style={{ width: 15, height: 15 }} />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

