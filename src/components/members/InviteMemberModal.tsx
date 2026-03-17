'use client'
import { useState, useEffect } from 'react'
import type { ElementType } from 'react'
import { Modal } from '@/components/ui/modal'
import { Select, Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Crown, Shield, User, Link2, Copy, Check, MessageCircle } from 'lucide-react'
import type { CreateInvitePayload, MemberRole } from '@/types/member.types'

const ROLE_OPTIONS = [
  { value: 'couple',      label: 'Couple — full edit access'       },
  { value: 'planner',     label: 'Planner — manage everything'      },
  { value: 'family',      label: 'Family — view + RSVP updates'     },
  { value: 'helper',      label: 'Helper — task list only'          },
  { value: 'coordinator', label: 'Coordinator — view-only access'   },
]

const ROLE_ICONS: Record<MemberRole, ElementType> = {
  couple:      Crown,
  planner:     Shield,
  family:      User,
  helper:      User,
  coordinator: Shield,
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateInvitePayload) => Promise<{ token?: string } | void>
}

export function InviteMemberModal({ isOpen, onClose, onSubmit }: Props) {
  const [role, setRole] = useState<MemberRole>('family')
  const [expiry, setExpiry] = useState('7')
  const [inviteLink, setInviteLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<'form' | 'link'>('form')

  useEffect(() => {
    if (isOpen) { setRole('family'); setExpiry('7'); setInviteLink(''); setCopied(false); setStep('form') }
  }, [isOpen])

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!role) { return }   // role always has a default; guard against edge cases
    setIsLoading(true)
    try {
      const result = await onSubmit({ role, expiresInDays: Number(expiry) })
      if (result && typeof result === 'object' && 'token' in result && result.token) {
        const base = typeof window !== 'undefined' ? window.location.origin : ''
        setInviteLink(`${base}/invite/${result.token}`)
        setStep('link')
      } else {
        onClose()
      }
    } finally {
      setIsLoading(false)
    }
  }

  const copy = async () => {
    await navigator.clipboard.writeText(inviteLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const RoleIcon = ROLE_ICONS[role]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite someone">
      {step === 'form' ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Role preview */}
          <div className="flex items-center gap-3 rounded-xl p-3.5" style={{ background: 'var(--bg-muted)' }}>
            <div className="flex items-center justify-center w-9 h-9 rounded-xl" style={{ background: 'var(--accent-muted)' }}>
              <RoleIcon className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {ROLE_OPTIONS.find(r => r.value === role)?.label.split('—')[0].trim()}
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {ROLE_OPTIONS.find(r => r.value === role)?.label.split('—')[1]?.trim()}
              </p>
            </div>
          </div>

          <Select label="Role" value={role}
            onChange={e => setRole(e.target.value as MemberRole)}
            options={ROLE_OPTIONS} />

          <Select label="Link expires in" value={expiry}
            onChange={e => setExpiry(e.target.value)}
            options={[
              { value: '1',  label: '1 day'   },
              { value: '3',  label: '3 days'  },
              { value: '7',  label: '7 days'  },
              { value: '30', label: '30 days' },
            ]} />

          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            An invite link will be generated. Anyone with the link can join until it expires.
          </p>

          <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" isLoading={isLoading} leftIcon={<Link2 className="h-4 w-4" />}>
              Generate link
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 rounded-xl px-4 py-3 border" style={{ borderColor: 'var(--success)', background: 'color-mix(in srgb, var(--success) 10%, transparent)' }}>
            <Check className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--success)' }} />
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--success)' }}>
              Invite link created successfully
            </p>
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Share this link
            </p>
            <div className="flex gap-2">
              <div className="flex-1 rounded-xl border px-3 py-2.5 text-sm truncate"
                style={{ background: 'var(--bg-muted)', borderColor: 'var(--border)', fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
                {inviteLink}
              </div>
              <button
                onClick={copy}
                className="flex-shrink-0 flex items-center justify-center gap-1.5 px-3 rounded-xl border transition-all text-sm font-medium min-w-[80px]"
                style={{
                  background: copied ? 'color-mix(in srgb, var(--success) 12%, transparent)' : 'var(--accent-muted)',
                  borderColor: copied ? 'var(--success)' : 'var(--accent-primary)',
                  color: copied ? 'var(--success)' : 'var(--accent-primary)',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Expires in {expiry} day{expiry !== '1' ? 's' : ''}. Only share with people you trust. Share on WhatsApp to send via chat.
          </p>
          <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 px-5 py-4 border-t rounded-b-2xl"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
