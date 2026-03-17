export type UserRole = "owner" | "couple" | "planner" | "family" | "helper";

export type AccountType = 'couple' | 'planner'
export type PlanTier = 'free' | 'pro'

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  accountType: AccountType;
  plan: PlanTier;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  deviceName: string;
  browser: string;
  ipAddress: string;
  location?: string;
  lastActive: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
  role: "couple" | "planner";
}
