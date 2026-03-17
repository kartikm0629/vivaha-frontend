// features/invites/types/invite.types.ts
export type InviteRole = 'planner' | 'viewer'
export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked'

export interface Invite {
  id: string
  weddingId: string
  email: string
  role: InviteRole
  status: InviteStatus
  inviteUrl: string
  token: string
  expiresAt: string
  createdAt: string
}

export interface CreateInvitePayload {
  email: string
  role: InviteRole
}
