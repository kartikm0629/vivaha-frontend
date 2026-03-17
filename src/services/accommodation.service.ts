import { get, post, put, del } from "./api-client";
import type { Accommodation, CreateAccommodationPayload } from "@/types/accommodation.types";

export const accommodationService = {
  getAll: (weddingId: string) =>
    get<Accommodation[]>(`/weddings/${weddingId}/accommodation`),

  create: (weddingId: string, payload: CreateAccommodationPayload) =>
    post<Accommodation>(`/weddings/${weddingId}/accommodation`, payload),

  update: (weddingId: string, id: string, payload: Partial<CreateAccommodationPayload>) =>
    put<Accommodation>(`/weddings/${weddingId}/accommodation/${id}`, payload),

  delete: (weddingId: string, id: string) =>
    del<void>(`/weddings/${weddingId}/accommodation/${id}`),
};
