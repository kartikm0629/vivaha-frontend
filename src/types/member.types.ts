export type MemberRole = "couple" | "planner" | "family" | "helper" | "coordinator";
export type InviteStatus = "pending" | "accepted" | "expired";

export interface WeddingMember {
  id: string;
  weddingId: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: MemberRole;
  joinedAt: string;
}

export interface Invite {
  id: string;
  weddingId: string;
  token: string;
  role: MemberRole;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
  inviteUrl?: string;
}

export interface CreateInvitePayload {
  role: MemberRole;
  expiresInDays?: number;
}
