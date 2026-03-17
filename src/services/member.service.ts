import { get, post, del } from "./api-client";
import type { WeddingMember, Invite, CreateInvitePayload } from "@/types/member.types";

export const memberService = {
  getAll: (weddingId: string) =>
    get<WeddingMember[]>(`/weddings/${weddingId}/members`),

  remove: (weddingId: string, memberId: string) =>
    del<void>(`/weddings/${weddingId}/members/${memberId}`),

  createInvite: (weddingId: string, payload: CreateInvitePayload) =>
    post<Invite>(`/weddings/${weddingId}/invites`, payload),

  getInvites: (weddingId: string) =>
    get<Invite[]>(`/weddings/${weddingId}/invites`),

  acceptInvite: (token: string) =>
    post<{ weddingId: string }>(`/invites/${token}/accept`),

  revokeInvite: (weddingId: string, inviteId: string) =>
    del<void>(`/weddings/${weddingId}/invites/${inviteId}`),
};
