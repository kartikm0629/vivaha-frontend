import { get, post, put, del } from "./api-client";
import type { WeddingEvent, CreateEventPayload, UpdateEventPayload } from "@/types/event.types";

export const eventService = {
  getAll: (weddingId: string) =>
    get<WeddingEvent[]>(`/weddings/${weddingId}/events`),

  getById: (weddingId: string, eventId: string) =>
    get<WeddingEvent>(`/weddings/${weddingId}/events/${eventId}`),

  create: (weddingId: string, payload: CreateEventPayload) =>
    post<WeddingEvent>(`/weddings/${weddingId}/events`, payload),

  update: (weddingId: string, eventId: string, payload: UpdateEventPayload) =>
    put<WeddingEvent>(`/weddings/${weddingId}/events/${eventId}`, payload),

  delete: (weddingId: string, eventId: string) =>
    del<void>(`/weddings/${weddingId}/events/${eventId}`),
};
