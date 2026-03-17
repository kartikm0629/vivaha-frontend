import { post, get, del, patch } from "./api-client";
import type { User, Session, LoginCredentials, SignupCredentials } from "@/types/auth.types";

export const authService = {
  login: (credentials: LoginCredentials) =>
    post<{ user: User; token: string }>("/auth/login", credentials),

  signup: (credentials: SignupCredentials) =>
    post<{ user: User }>("/auth/signup", credentials),

  logout: () =>
    post<void>("/auth/logout"),

  forgotPassword: (email: string) =>
    post<void>("/auth/forgot-password", { email }),

  getMe: () =>
    get<User>("/auth/me"),

  updateMe: (payload: { name: string }) =>
    patch<User>("/auth/me", payload),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    post<void>("/auth/password", payload),

  getSessions: () =>
    get<Session[]>("/auth/sessions"),

  logoutSession: (sessionId: string) =>
    del<void>(`/auth/sessions/${sessionId}`),

  logoutAllSessions: () =>
    del<void>("/auth/sessions"),
};
