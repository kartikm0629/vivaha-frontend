export type RSVPStatus = "pending" | "confirmed" | "declined" | "maybe";
export type GuestGroup = "bride_family" | "groom_family" | "friends" | "general";

export interface Guest {
  id: string;
  weddingId: string;
  name: string;
  group: GuestGroup;
  phone?: string;
  email?: string;
  rsvpStatus: RSVPStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGuestPayload {
  name: string;
  group: GuestGroup;
  phone?: string;
  email?: string;
  rsvpStatus?: RSVPStatus;
  notes?: string;
}

export type UpdateGuestPayload = Partial<CreateGuestPayload>;

export interface GuestFilters {
  search?: string;
  group?: GuestGroup | "all";
  rsvpStatus?: RSVPStatus | "all";
}

export type RsvpStatus = RSVPStatus

export interface GuestFormData {
  name: string
  group: GuestGroup
  phone: string
  email: string
  rsvpStatus: RSVPStatus
  notes: string
}

export interface GuestStats {
  total: number
  confirmed: number
  pending: number
  declined: number
  maybe: number
}
