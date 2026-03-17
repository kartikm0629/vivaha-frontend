'use client'
import { useState } from 'react'
import { Plus, UserCog, Mail, Crown, Shield, User, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { Button } from '@/components/ui/button'
import { SectionLabel } from '@/components/ui/section-label'
import { Modal } from '@/components/ui/modal'
import { Input, Select } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { PlannerPremiumGuard } from '@/features/planner/components/PlannerPremiumGuard'
import { usePlannerTeam } from '@/features/planner/hooks/usePlannerHooks'
import { usePlannerWeddings } from '@/features/planner/hooks/usePlannerWeddings'
import type { PlannerTeamMember } from '@/features/planner/types/planner.types'
import { plannerService } from '@/features/planner/services/planner.service'

const ROLE_META: Record<PlannerTeamMember['role'], { icon: React.ElementType; label: string; color: string; desc: string }> = {
  'co-planner':  { icon: Crown,  label: 'Co-planner',  color: 'var(--accent-primary)', desc: 'Full access to all weddings' },
  'assistant':   { icon: Shield, label: 'Assistant',   color: 'var(--info)',           desc: 'Can view and update tasks'   },
  'coordinator': { icon: User,   label: 'Coordinator', color: 'var(--success)',         desc: 'Day-of coordination access'  },
}

const ROLE_OPTIONS = [
  { value: 'co-planner',  label: 'Co-planner'  },
  { value: 'assistant',   label: 'Assistant'   },
  { value: 'coordinator', label: 'Coordinator' },
]

export default function PlannerTeamPage() {
  return (
    <PlannerPremiumGuard feature="team">
      <TeamContent />
    </PlannerPremiumGuard>
  )
}

function TeamContent() {
  const { team, isLoading, inviteMember, removeMember, refresh } = usePlannerTeam()
  const { weddings } = usePlannerWeddings()
  const [addOpen, setAddOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<PlannerTeamMember | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<PlannerTeamMember['role']>('assistant')
  const [inviting, setInviting] = useState(false)

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) { toast.error('Email required'); return }
    setInviting(true)
    try {
      await toast.promise(inviteMember(inviteEmail, inviteRole), {
        loading: 'Sending invite…', success: 'Invite sent', error: 'Could not send invite',
      })
      setInviteEmail('')
      setAddOpen(false)
    } finally { setInviting(false) }
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto animate-slide-up">
      <PageHeader
        title="Team"
        subtitle={`${team.length} team member${team.length !== 1 ? 's' : ''}`}
        action={<ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" />Invite member</ShimmerButton>}
        decoration={
          team.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: 600, color: 'var(--info)', lineHeight: 1 }}>
                {team.length}
              </span>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                members
              </span>
            </div>
          ) : <UserCog className="h-12 w-12" style={{ color: 'var(--info)', opacity: 0.15 }} />
        }
      />

      {/* Role cards — only when no members yet */}
      {team.length === 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {(Object.entries(ROLE_META) as [PlannerTeamMember['role'], typeof ROLE_META[keyof typeof ROLE_META]][]).map(([role, meta]) => {
            const Icon = meta.icon
            return (
              <div key={role} className="rounded-2xl border p-3"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="h-3.5 w-3.5" style={{ color: meta.color }} />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{meta.label}</span>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{meta.desc}</p>
              </div>
            )
          })}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton rounded-2xl h-20" />)}
        </div>
      ) : team.length === 0 ? (
        <div style={{
          padding: '32px 24px', borderRadius: 16, border: '1px solid var(--border)',
          background: 'var(--bg-card)', textAlign: 'center',
        }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 52, height: 52, borderRadius: 14, background: 'color-mix(in srgb, var(--info) 12%, transparent)',
            marginBottom: 16 }}>
            <UserCog className="h-6 w-6" style={{ color: 'var(--info)' }} />
          </div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 600,
            color: 'var(--text-primary)', marginBottom: 6 }}>
            Build your team
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)',
            lineHeight: 1.6, maxWidth: 360, margin: '0 auto 20px' }}>
            Invite co-planners, assistants, and day-of coordinators. Assign them to specific
            weddings to delegate work and track progress.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap',
            marginBottom: 24 }}>
            {Object.entries(ROLE_META).map(([role, meta]) => {
              const Icon = meta.icon
              return (
                <div key={role} style={{ display: 'flex', alignItems: 'center', gap: 6,
                  padding: '5px 12px', borderRadius: 20,
                  background: `color-mix(in srgb, ${meta.color} 10%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${meta.color} 25%, transparent)` }}>
                  <Icon style={{ width: 12, height: 12, color: meta.color }} />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
                    fontWeight: 600, color: meta.color }}>{meta.label}</span>
                </div>
              )
            })}
          </div>
          <ShimmerButton onClick={() => setAddOpen(true)} style={{ fontSize: 14 }}>
            <Plus className="h-4 w-4 mr-1.5" />Invite first member
          </ShimmerButton>
        </div>
      ) : (
        <>
          <SectionLabel count={team.length}>Team members</SectionLabel>
          <div className="space-y-3">
            {team.map(member => {
              const meta = ROLE_META[member.role]
              const Icon = meta.icon
              const assignedWeddings = weddings.filter(w => member.assignedWeddingIds?.includes(w.id))

              return (
                <div key={member.id}
                  className="flex items-start gap-3 rounded-2xl border p-4 group"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                  {/* Avatar */}
                  <div className="flex items-center justify-center rounded-full flex-shrink-0"
                    style={{ width: 40, height: 40, background: `color-mix(in srgb, ${meta.color} 12%, transparent)`, color: meta.color }}>
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {member.name}
                      </p>
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: `color-mix(in srgb, ${meta.color} 12%, transparent)`, color: meta.color, fontFamily: 'var(--font-sans)' }}>
                        {meta.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Mail className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{member.email}</p>
                    </div>

                    {/* Assigned weddings */}
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>
                        Assigned weddings ({member.assignedWeddingIds?.length ?? 0})
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {weddings.map(w => {
                          const assigned = member.assignedWeddingIds?.includes(w.id)
                          return (
                            <button
                              key={w.id}
                              onClick={async () => {
                                try {
                                  await plannerService.assignWedding(member.id, w.id)
                                  await refresh()
                                  toast(assigned ? `Removed from ${w.name}` : `Assigned to ${w.name}`)
                                } catch {
                                  toast.error('Could not update assignment')
                                }
                              }}
                              style={{
                                fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 20,
                                cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 120ms ease',
                                border: assigned ? 'none' : '1px solid var(--border)',
                                background: assigned ? 'var(--info)' : 'transparent',
                                color: assigned ? '#fff' : 'var(--text-muted)',
                              }}
                            >
                              {w.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  <Button variant="ghost" size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => setRemoveTarget(member)}
                    style={{ color: 'var(--danger)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Invite modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Invite team member"
        description="They'll receive an email with a link to join your planner workspace.">
        <form onSubmit={handleInvite} className="space-y-4" noValidate>
          <Input label="Email address" type="email" value={inviteEmail}
            onChange={e => setInviteEmail(e.target.value)} placeholder="colleague@example.com" required autoFocus />
          <Select label="Role" value={inviteRole}
            onChange={e => setInviteRole(e.target.value as PlannerTeamMember['role'])}
            options={ROLE_OPTIONS} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={inviting}>Send invite</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!removeTarget}
        title="Remove team member?"
        description={`${removeTarget?.name} will lose access to your planner workspace.`}
        confirmLabel="Remove" isDangerous isLoading={isRemoving}
        onConfirm={async () => {
          if (!removeTarget) return
          setIsRemoving(true)
          try { await toast.promise(removeMember(removeTarget.id), { loading: 'Removing…', success: 'Removed', error: 'Could not remove' }); setRemoveTarget(null) }
          finally { setIsRemoving(false) }
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  )
}
