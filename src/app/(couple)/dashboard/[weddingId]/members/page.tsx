'use client'
import { useEffect } from 'react'
import { Plus, UserCog, Mail, Crown, Shield, User } from 'lucide-react'
import { useMembers } from '@/hooks/useMembers'
import { memberService } from '@/services/member.service'
import { MemberCard } from '@/components/members/MemberCard'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { EmptyState } from '@/components/ui/empty-state'
import { InviteMemberModal } from '@/components/members/InviteMemberModal'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useModalContext } from '@/context/ModalContext'
import toast from 'react-hot-toast'
import { PageHeader } from '@/components/ui/page-header'
import { SectionLabel } from '@/components/ui/section-label'
import type { Invite } from '@/types/member.types'
import { useParams } from 'next/navigation'

const ROLE_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  owner:   { icon: Crown,  color: '#c8581a', bg: 'rgba(200,88,26,0.12)',  label: 'Owner'   },
  planner: { icon: Shield, color: 'var(--info)', bg: 'color-mix(in srgb, var(--info) 10%, transparent)',  label: 'Planner' },
  viewer:  { icon: User,   color: '#64748b', bg: 'rgba(100,116,139,0.12)', label: 'Viewer'  },
}

export default function MembersPage() {
  const { weddingId } = useParams<{ weddingId: string }>()
  const { members, invites, isLoading, createInvite, removeMember } = useMembers(weddingId)
  const inviteModal = useDisclosure()
  const { register } = useModalContext()
  useEffect(() => register('member', inviteModal.open), [register, inviteModal.open])

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto animate-slide-up">

      <PageHeader
        title="Members"
        subtitle={`${members.length} people have access to this wedding`}
        action={<ShimmerButton onClick={inviteModal.open} style={{ fontSize: 14 }}><Plus className="h-4 w-4 mr-1.5" /> Invite</ShimmerButton>}
        decoration={
          <svg viewBox="0 0 56 40" width="64" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-primary)', marginTop: 6 }}>
            {/* Center person */}
            <circle cx="28" cy="12" r="6" strokeWidth="1.8" />
            <path d="M16 38 C16 30 40 30 40 38" strokeWidth="1.8" />
            {/* Left person */}
            <circle cx="10" cy="15" r="4.5" strokeWidth="1.5" />
            <path d="M2 35 C2 29 18 29 18 35" strokeWidth="1.5" />
            {/* Right person */}
            <circle cx="46" cy="15" r="4.5" strokeWidth="1.5" />
            <path d="M38 35 C38 29 54 29 54 35" strokeWidth="1.5" />
          </svg>
        }
      />

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="skeleton h-10 w-10 rounded-full" />
              <div className="flex-1">
                <div className="skeleton h-3.5 w-32 rounded mb-1.5" />
                <div className="skeleton h-2.5 w-48 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={<UserCog className="h-8 w-8" />}
          title="Just you for now"
          description="Invite the people helping with this wedding."
          action={{ label: 'Send first invite', onClick: inviteModal.open }}
        />
      ) : (
        <div>
          <SectionLabel count={members.length}>Active members</SectionLabel>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden mb-6" style={{ boxShadow: 'var(--shadow-sm)' }}>
            {members.map((member, i) => (
              <div
                key={member.id}
                className="border-b border-[var(--border)] last:border-0 animate-slide-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
<MemberCard
                    member={member}
                    canRemove={true}
                    onRemove={async () => {
                      try {
                        if ('vibrate' in navigator) navigator.vibrate([20, 10, 20])
                        await toast.promise(removeMember(member.id), { loading: 'Removing…', success: 'Member removed', error: 'Could not remove' })
                      } catch {}
                    }}
                  />
              </div>
            ))}
          </div>
        </div>
      )}

      {invites.length > 0 && (
        <div>
          <SectionLabel count={invites.length}>Pending invites</SectionLabel>
          <div className="space-y-2">
            {invites.map((invite: Invite) => {
              const cfg = ROLE_CONFIG[invite.role] ?? ROLE_CONFIG.viewer
              const Icon = cfg.icon
              return (
                <div key={invite.id}
                  className="flex items-center gap-3 p-4 rounded-2xl border-2 border-dashed animate-slide-up"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
                  <div className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: cfg.bg }}>
                    <Icon className="h-4 w-4" style={{ color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                      {cfg.label}
                    </p>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {invite.status} · Expires {new Date(invite.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  {/* WhatsApp share */}
                  {invite.inviteUrl && (
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent('You\'re invited to help plan our wedding! Join here: ' + invite.inviteUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
                      style={{ background: '#25D366', color: '#fff', fontFamily: 'var(--font-sans)', textDecoration: 'none', flexShrink: 0 }}
                      aria-label="Share invite via WhatsApp"
                    >
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.285 7.044L.789 23.487l4.541-1.462A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.805 9.805 0 01-5.032-1.388l-.361-.214-3.741 1.204 1.178-3.63-.235-.374A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182 17.42 2.182 21.818 6.58 21.818 12c0 5.42-4.398 9.818-9.818 9.818z"/></svg>
                      WhatsApp
                    </a>
                  )}
  <div className="flex items-center gap-2">
                  <span
                    className="text-xs px-2.5 py-1 rounded-full"
                    style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}
                  >
                    Pending
                  </span>
                  <button
                    onClick={async () => {
                      try {
                        await memberService.revokeInvite(weddingId, invite.id)
                        toast.success('Invite revoked')
                      } catch { toast.error('Could not revoke') }
                    }}
                    className="text-xs px-2 py-1 rounded-lg transition-colors"
                    onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)' }}
                  >
                    Revoke
                  </button>
                </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      <button className="fab md:hidden" onClick={inviteModal.open} aria-label="Invite member"><Plus className="h-6 w-6" /></button>
      <InviteMemberModal
        isOpen={inviteModal.isOpen}
        onClose={inviteModal.close}
        onSubmit={async (data) => {
          try {
            if (!createInvite) throw new Error('createInvite not available')
            const result = await createInvite(data)
            toast.success('Invite created')
            inviteModal.close()
            return result
          } catch {
            toast.error('Could not create invite')
          }
        }}
      />
    </div>
  )
}
