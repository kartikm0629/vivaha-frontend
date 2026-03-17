import { get, post, put, del } from "./api-client";
import type { Guest, CreateGuestPayload, UpdateGuestPayload } from "@/types/guest.types";

export const guestService = {
  getAll: (weddingId: string) =>
    get<Guest[]>(`/weddings/${weddingId}/guests`),

  getById: (weddingId: string, guestId: string) =>
    get<Guest>(`/weddings/${weddingId}/guests/${guestId}`),

  create: (weddingId: string, payload: CreateGuestPayload) =>
    post<Guest>(`/weddings/${weddingId}/guests`, payload),

  update: (weddingId: string, guestId: string, payload: UpdateGuestPayload) =>
    put<Guest>(`/weddings/${weddingId}/guests/${guestId}`, payload),

  delete: (weddingId: string, guestId: string) =>
    del<void>(`/weddings/${weddingId}/guests/${guestId}`),

  bulkImport: (weddingId: string, guests: CreateGuestPayload[]) =>
    post<Guest[]>(`/weddings/${weddingId}/guests/bulk`, { guests }),
};
