import { get, post, put, del } from "./api-client";
import type { Shagun, CreateShagunPayload } from "@/types/shagun.types";

export const shagunService = {
  getAll: (weddingId: string) =>
    get<Shagun[]>(`/weddings/${weddingId}/shagun`),

  create: (weddingId: string, payload: CreateShagunPayload) =>
    post<Shagun>(`/weddings/${weddingId}/shagun`, payload),

  update: (weddingId: string, id: string, payload: Partial<CreateShagunPayload>) =>
    put<Shagun>(`/weddings/${weddingId}/shagun/${id}`, payload),

  delete: (weddingId: string, id: string) =>
    del<void>(`/weddings/${weddingId}/shagun/${id}`),
};
