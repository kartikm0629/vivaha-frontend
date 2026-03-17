import { get, post, put, del } from "./api-client";
import type { Task, CreateTaskPayload, UpdateTaskPayload } from "@/types/task.types";

export const taskService = {
  getAll: (weddingId: string) =>
    get<Task[]>(`/weddings/${weddingId}/tasks`),

  create: (weddingId: string, payload: CreateTaskPayload) =>
    post<Task>(`/weddings/${weddingId}/tasks`, payload),

  update: (weddingId: string, taskId: string, payload: UpdateTaskPayload) =>
    put<Task>(`/weddings/${weddingId}/tasks/${taskId}`, payload),

  delete: (weddingId: string, taskId: string) =>
    del<void>(`/weddings/${weddingId}/tasks/${taskId}`),
};
